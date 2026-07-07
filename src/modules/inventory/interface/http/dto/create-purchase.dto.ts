import { IsString, IsOptional, IsDateString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreatePurchaseDto {
  @ApiPropertyOptional({ description: "Fecha del viaje de compra (ISO 8601)" })
  @IsOptional()
  @IsDateString()
  tripDate?: string;

  @ApiPropertyOptional({ description: "ID de la tienda (Store)" })
  @IsOptional()
  @IsString()
  storeId?: string;

  @ApiPropertyOptional({ description: "Notas del viaje" })
  @IsOptional()
  @IsString()
  notes?: string;
}
