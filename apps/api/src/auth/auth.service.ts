
import {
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
   * Creates a global user identity using an Argon2id password hash.
   * Tenant creation and membership assignment remain separate operations.
   */
  async register(input: RegisterDto) {
    const email = input.email.trim().toLowerCase();

    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
      memoryCost: 65_536,
      timeCost: 3,
      parallelism: 4,
    });

    try {
      return await this.prisma.user.create({
        data: {
          email,
          firstName: input.firstName.trim(),
          lastName: input.lastName.trim(),
          passwordHash,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          createdAt: true,
        },
      });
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

    if (!user) {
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
   */
  private isEmailConflict(error: unknown): boolean {
    if (
      !(error instanceof Prisma.PrismaClientKnownRequestError) ||
      error.code !== "P2002"
    ) {
      return false;
    }

    const target = error.meta?.target;

    return Array.isArray(target)
      ? target.includes("email")
      : typeof target === "string" && target.includes("email");
  }
}
