import { randomUUID } from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import argon2 from "argon2";
import { Prisma } from "../database/generated/prisma/client.js";
import { PrismaService } from "../database/prisma.service.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";
import { SessionService } from "./sessions/session.service.js";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password.";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionService: SessionService,
  ) {}

  /**
   * Creates a user, business tenant, category associations, and owner
   * membership atomically. No partial account is committed if any step fails.
   */
  async register(input: RegisterDto) {
    const email = input.email.trim().toLowerCase();
    const categoryCodes = [...new Set(input.business.categoryCodes)];

    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
      memoryCost: 65_536,
      timeCost: 3,
      parallelism: 4,
    });

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const categories = await tx.businessCategory.findMany({
            where: {
              code: { in: categoryCodes },
              isActive: true,
            },
            select: {
              id: true,
              code: true,
              name: true,
            },
          });

          if (categories.length !== categoryCodes.length) {
            const availableCodes = new Set(
              categories.map((category) => category.code),
            );

            const invalidCodes = categoryCodes.filter(
              (code) => !availableCodes.has(code),
            );

            throw new BadRequestException({
              message: "One or more business categories are unavailable.",
              invalidCategoryCodes: invalidCodes,
            });
          }

          const user = await tx.user.create({
            data: {
              email,
              firstName: input.firstName.trim(),
              lastName: input.lastName.trim(),
              phoneNumber: input.phoneNumber.trim(),
              passwordHash,
            },
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phoneNumber: true,
              createdAt: true,
            },
          });

          const tenant = await tx.tenant.create({
            data: {
              name: input.business.name.trim(),
              slug: this.createTenantSlug(input.business.name),
              businessStage: input.business.stage,
              countryCode: input.business.countryCode,
              categories: {
                create: categories.map((category) => ({
                  category: {
                    connect: { id: category.id },
                  },
                })),
              },
            },
            select: {
              id: true,
              name: true,
              slug: true,
              businessStage: true,
              countryCode: true,
            },
          });

          const membership = await tx.membership.create({
            data: {
              userId: user.id,
              tenantId: tenant.id,
              role: "OWNER",
              status: "ACTIVE",
            },
            select: {
              id: true,
              role: true,
              status: true,
            },
          });

          return {
            user,
            business: {
              ...tenant,
              categories: categories.map(({ code, name }) => ({
                code,
                name,
              })),
            },
            membership,
          };
        },
        {
          maxWait: 10_000,
          timeout: 30_000,
        },
      );
    } catch (error: unknown) {
      if (this.isEmailConflict(error)) {
        throw new ConflictException({
          statusCode: 409,
          message: "An account with this email already exists.",
          error: "Conflict",
        });
      }

      throw error;
    }
  }

  /**
   * Creates a readable tenant slug with a random suffix to avoid
   * collisions between businesses with identical display names.
   */
  private createTenantSlug(businessName: string): string {
    const base = businessName
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60)
      .replace(/-+$/g, "");

    return `${base || "business"}-${randomUUID().slice(0, 8)}`;
  }

  /**
   * Verifies credentials and creates a database-backed authentication session.
   * The raw token is returned only to the controller for the HTTP-only cookie.
   */
  async login(input: LoginDto) {
    const email = input.email.trim().toLowerCase();

    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        passwordHash: true,
      },
    });

    if (!user?.passwordHash) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const passwordIsValid = await argon2.verify(
      user.passwordHash,
      input.password,
    );

    if (!passwordIsValid) {
      throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    }

    const { token, session } = await this.sessionService.createSession(
      user.id,
      input.rememberMe ?? false,
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      token,
      expiresAt: session.expiresAt,
    };
  }

  /**
   * Returns the authenticated user's public profile after validating
   * the supplied database-backed session token.
   */
  async getCurrentUser(token: string) {
    const session = await this.sessionService.validateSession(token);
    return session.user;
  }

  /**
   * Revokes the session associated with the supplied browser cookie.
   */
  async logout(token: string): Promise<void> {
    await this.sessionService.revokeSession(token);
  }

  /**
   * Identifies email uniqueness violations without hiding unrelated
   * database errors.
   *
   * Prisma's PostgreSQL adapter reports the model name in metadata.
   * The User model's relevant unique constraint here is its email.
   */
  private isEmailConflict(error: unknown): boolean {
    if (
      !(error instanceof Prisma.PrismaClientKnownRequestError) ||
      error.code !== "P2002"
    ) {
      return false;
    }

    return error.meta?.modelName === "User";
  }
}
