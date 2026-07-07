import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

export class LoginDto {
  @ApiProperty({ example: "admin@example.invalid" })
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @ApiProperty({ example: "replace-with-local-password" })
  @IsString()
  @MinLength(4)
  @MaxLength(128)
  password!: string;
}
