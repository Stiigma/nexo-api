import { IsString, IsOptional, IsBoolean, IsInt, IsObject, Min, Max, MinLength } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";

/** DTO para crear una entidad de catálogo simple (name + displayOrder + active + metadata). */
export class CreateSimpleCatalogDto {
  @ApiProperty({ example: "Nike", description: "Nombre del catálogo" })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiPropertyOptional({ default: 0, description: "Orden de visualización" })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(9999)
  displayOrder?: number;

  @ApiPropertyOptional({ default: true, description: "Si el catálogo está activo" })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({ description: "Metadata adicional (JSONB)" })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
