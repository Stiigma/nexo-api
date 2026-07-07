import { IsString, IsOptional, IsNumber, IsEnum, MinLength, IsDecimal } from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ItemStatus } from "../../../domain/item-status.enum";

export class CreateItemDto {
  @ApiProperty({ description: "Código interno único (ej. NX-0001)" })
  @IsString()
  @MinLength(1)
  internalCode!: string;

  @ApiPropertyOptional({ description: "Nombre del producto. Si no se provee se deriva de Marca + Categoría" })
  @IsOptional()
  @IsString()
  productName?: string;

  @ApiProperty({ description: "ID de la marca (Brand)" })
  @IsString()
  brandId!: string;

  @ApiProperty({ description: "ID de la categoría (Category)" })
  @IsString()
  categoryId!: string;

  @ApiProperty({ description: "ID de la condición (Condition)" })
  @IsString()
  conditionId!: string;

  @ApiPropertyOptional({ description: "ID de la talla (Size)" })
  @IsOptional()
  @IsString()
  sizeId?: string;

  @ApiPropertyOptional({ description: "ID del color (Color)" })
  @IsOptional()
  @IsString()
  colorId?: string;

  @ApiPropertyOptional({ description: "ID del purchase asociado" })
  @IsOptional()
  @IsString()
  purchaseId?: string;

  @ApiPropertyOptional({ enum: ItemStatus, default: ItemStatus.ACQUIRED_STOCK })
  @IsOptional()
  @IsEnum(ItemStatus)
  status?: ItemStatus;

  @ApiPropertyOptional({ description: "Ubicación física del artículo" })
  @IsOptional()
  @IsString()
  physicalLocation?: string;

  @ApiPropertyOptional({ default: "USD", description: "Moneda del costo original" })
  @IsOptional()
  @IsString()
  costCurrency?: string;

  @ApiProperty({ description: "Costo original del artículo" })
  @Type(() => Number)
  @IsNumber()
  costAmount!: number;

  @ApiPropertyOptional({ description: "Equivalente del costo en MXN" })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  costMxnEq?: number;

  @ApiPropertyOptional({ description: "Tipo de cambio aplicado" })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  exchangeRate?: number;

  @ApiPropertyOptional({ description: "Precio objetivo de venta en MXN" })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  targetPriceMxn?: number;

  @ApiPropertyOptional({ description: "Precio mínimo aceptable en MXN" })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minPriceMxn?: number;

  @ApiPropertyOptional({ description: "Notas internas" })
  @IsOptional()
  @IsString()
  notes?: string;
}
