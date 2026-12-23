import { Transform, Type } from "class-transformer";
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from "class-validator";

const BUSINESS_STAGES = ["OPERATING", "PLANNING"] as const;

/**
 * Validation the business details collected during account registration
 */

export class RegisterBusinessDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @IsIn(BUSINESS_STAGES) stage!: (typeof BUSINESS_STAGES)[number];

  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toUpperCase() : value,
  )
  @IsIn(["KE"])
  countryCode!: string;

  @Transform(({ value }) =>
    Array.isArray(value)
      ? value.map((item) =>
          typeof item === "string" ? item.trim().toUpperCase() : item,
        )
      : value,
  )
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsString({ each: true })
  @Matches(/^[A-Z0-9_]+$/, { each: true })
  categoryCodes!: string[];
}

/**
 * Validates and normalizes the public registration payload, passwords are intentionally not trimmed ortransformed because whitespace may be part of a user's chosen passwords.
 */

export class RegisterDto {
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  firstName!: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  lastName!: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsPhoneNumber()
  phoneNumber!: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password!: string;

  @ValidateNested()
  @Type(() => RegisterBusinessDto)
  business!: RegisterBusinessDto;
}
