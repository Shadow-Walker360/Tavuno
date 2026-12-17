import { Transform } from "class-transformer";
import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

/**
 * Validation the login request using the dame input rules as registration.
 */

export class LoginDto {
    @Transform(({ value }) => typeof value === "string" ? value.trim().toLowerCase() : value,)

    @IsEmail()
    @MaxLength(254)
    email!: string;

    //Preserve whitespace because it ay be part of the user's password.
    @IsString()
    @MinLength(12)
    @MaxLength(128)
    password!: string;
}