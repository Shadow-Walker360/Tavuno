import { ConflictException, Injectable } from "@nestjs/common";
import argon2, { argon2id } from "argon2";
import {Prisma} from "../database/generated/prisma/client.js";
import { PrismaService } from "../database/prisma.service.js";
import { RegisterDto } from "./dto/register.dto.js";

/**
 * Handles user identity operation
 * Tenant creation and membership assignment deliberately remain outside this service so a global user account is not tied to one bussiness.
 */

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService) {}

    /**
     * Creates a user account using and Argon2id password hash.
     * The database unique constraint is the final authority for email
     * uniqueness, including concurrent registration requests.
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
                    statusCode:409,
                    message: "An account with this email already exist.",
                    error: "Conflict",
                });
            }

            throw error;
        }
    }

    /**
     * Identifies email uniqueness violations without hiding unrelated database erors that should be handled by the application's exception and monitoring infrastructure.
     */

    private isEmailConflict (error: unknown): boolean {
        if(
            !(error instanceof Prisma.PrismaClientKnownRequestError)||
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