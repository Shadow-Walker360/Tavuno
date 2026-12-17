import{ Transform } from "class-transformer";
import { IsEmail, IsString, MaxLength, MinLength, } from "class-validator";

/**
 * Vlaidatoes nand normalizes the public useer-registrtation payload.
 * Passwords are intentinally not trimmed or transformed because whitesapces may be part of a user's choosen password.
 */

export class RegisterDto {
    @Transform(({ value }) => 
    typeof value === "string" ? value.trim().toLowerCase() : value,)
    
    @IsEmail()
    @MaxLength(254)
    email!: string;

    @Transform(({ value }) => typeof value === "string" ? value.trim () : value,)

    @IsString()
    @MinLength(1)
    @MaxLength(80)
    firstName!: string;

    @Transform(({ value }) => typeof value === "string" ? value.trim() : value,)

    @IsString()
    @MinLength(1)
    @MaxLength(80)
    lastName! : string;

    @IsString()
    @MinLength(12)
    @MaxLength( 128)
    password! : string;
}

