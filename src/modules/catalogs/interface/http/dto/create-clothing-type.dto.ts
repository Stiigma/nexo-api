import { IsString, IsOptional, IsBoolean, IsInt, Min, Max, MinLength, IsUUID } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";

/** DTO para crear un tipo de ropa. */
export class CreateClothingTypeDto {
  @ApiProperty({ description: "UUID de la sección" })
  @IsUUID("4")
  sectionId!: string;

  @ApiProperty({ example: "T-Shirt", description: "Nombre en inglés" })
  @IsString()
  @MinLength(1)
  nameEn!: string;

  @ApiProperty({ example: "Playera", description: "Nombre en español" })
  @IsString()
  @MinLength(1)
  nameEs!: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(9999)
  displayOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  active?: boolean;
}
