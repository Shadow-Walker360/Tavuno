import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Post,
    Req,
    Res,
    UnauthorizedException,
    ValidationPipe,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { CookieOptions, Request, Response } from "express";
import { AuthService } from "./auth.service.js";
import { LoginDto } from "./dto/login.dto.js";
import { RegisterDto } from "./dto/register.dto.js";

const SESSION_COOKIE_NAME = "tavuno_session";

@Controller("auth")
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly configService: ConfigService,
    ) {}

    /**
     * Builds consistent cookie attributes for setting and clearing the authentication cookie
     */
    private getSessionCookieOptions(): CookieOptions {
        const environment = this.configService.get<string>(
            "environment",
            "development",
        );

        return {
            httpOnly: true,
            secure: environment === "production",
            sameSite: "lax",
            path: "/",
        };
    }

    /**
     * Register a new global user identity. The response intentionally excludes the password hash.
     */
    @Post("register")
    register(
        @Body(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true,
            }),
        )
        registerDto: RegisterDto,
    ) {
        return this.authService.register(registerDto);
    }

    /**
     * Authenticates a user and stores the session token in an HTTP-only cookie.
     * The raw token is deliberately excluded from the JSON response.
     */
    @Post("login")
    @HttpCode(HttpStatus.OK)
    async login(
        @Body(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true,
            }),
        )
        loginDto: LoginDto,
        @Res({ passthrough: true }) response: Response,
    ) {
        const { token, expiresAt, user } = await this.authService.login(loginDto);
        const maxAge = Math.max(0, expiresAt.getTime() - Date.now());

        response.cookie(SESSION_COOKIE_NAME, token, {
            ...this.getSessionCookieOptions(),
            maxAge,
            expires: expiresAt,
        });

        return {
            user,
            expiresAt,
        };
    }

    /**
     * Returns the authenticated user's profile using the browser session cookie.
     */
    @Get("me")
    async getCurrentUser(@Req() request: Request) {
        const token = request.cookies?.[SESSION_COOKIE_NAME];

        if (!token) {
            throw new UnauthorizedException("Authentication required.");
        }
        return this.authService.getCurrentUser(token);
    }

    /**
     * Revokes the current session and clears the browser's session cookie.
     * Calling logout without a cookie is safe and remains idempotent.
     */
    @Post("logout")
    @HttpCode(HttpStatus.OK)
    async logout(
        @Req() request: Request,
        @Res({ passthrough: true }) response: Response,
    ) {
        const token = request.cookies?.[SESSION_COOKIE_NAME];

        if (token) {
            await this.authService.logout(token);
        }

        response.clearCookie(
            SESSION_COOKIE_NAME,
            this.getSessionCookieOptions(),
        );

        return {
            success: true,
        };
    }
}
