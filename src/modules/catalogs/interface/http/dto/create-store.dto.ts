import { IsString, IsOptional, IsBoolean, IsNumber, Min, Max, MinLength } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";

/** DTO para crear una tienda (campos extra: address, city, state, defaultTaxRate). */
export class CreateStoreDto {
  @ApiProperty({ example: "Walmart" })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiPropertyOptional({ example: "123 Main St" })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: "San Diego" })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: "CA" })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ example: 0.0775, description: "Tasa de impuesto (0-1)" })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  defaultTaxRate?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  active?: boolean;
}
