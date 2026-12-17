import {Body, Controller, Post, ValidationPipe,} from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { RegisterDto } from "./dto/register.dto.js";

@Controller("auth")
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    /**
     * Registers a new global user identity.
     * 
     * The response intentionally excludes the password hash.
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
    ){
        return this.authService.register(registerDto);
    }
}