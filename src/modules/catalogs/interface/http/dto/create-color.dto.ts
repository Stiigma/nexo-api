import { IsString, IsOptional, IsBoolean, MinLength, Matches } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";

/** DTO para crear un color (campo extra: hex). */
export class CreateColorDto {
  @ApiProperty({ example: "Negro" })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiProperty({ example: "#000000", description: "Código hexadecimal #RRGGBB" })
  @IsString()
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: "Formato hex inválido (ej. #1a5f4a)" })
  hex!: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  active?: boolean;
}
