
import {
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import { PrismaService } from "../../database/prisma.service.js";

const SESSION_TOKEN_BYTES = 32;
const DEFAULT_SESSION_DAYS = 1;
const REMEMBERED_SESSION_DAYS = 30;

@Injectable()
export class SessionService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generates a cryptographically secure opaque token.
   * Only its SHA-256 hash is persisted in PostgreSQL.
   */
  private generateToken(): string {
    return randomBytes(SESSION_TOKEN_BYTES).toString("base64url");
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  /**
   * Creates a new session and returns the raw token exactly once,
   * allowing the controller to place it in an HTTP-only cookie.
   */
  async createSession(userId: string, rememberMe = false) {
    const token = this.generateToken();
    const tokenHash = this.hashToken(token);

    const expiresAt = new Date();
    const sessionDays = rememberMe
      ? REMEMBERED_SESSION_DAYS
      : DEFAULT_SESSION_DAYS;

    expiresAt.setDate(expiresAt.getDate() + sessionDays);

    const session = await this.prisma.session.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    return {
      token,
      session,
    };
  }

  /**
   * Validates a session token against its stored hash.
   * Revoked and expired sessions are never accepted.
   */
  async validateSession(token: string) {
    const tokenHash = this.hashToken(token);

    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        revokedAt: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException("Invalid or expired session.");
    }

    return session;
  }

  /**
   * Revokes one session without affecting the user's other sessions.
   */
  async revokeSession(token: string): Promise<void> {
    const tokenHash = this.hashToken(token);

    await this.prisma.session.updateMany({
      where: {
        tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }
}
