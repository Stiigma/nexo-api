import { IsOptional, IsString, IsEnum } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { PaginatedQueryDto } from "../../../../../common/pagination/paginated-query.dto";
import { ItemStatus } from "../../../domain/item-status.enum";

export class ItemQueryDto extends PaginatedQueryDto {
  @ApiPropertyOptional({ description: "Filtrar por ID de marca" })
  @IsOptional()
  @IsString()
  brandId?: string;

  @ApiPropertyOptional({ description: "Filtrar por ID de categoría" })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ description: "Filtrar por ID de condición" })
  @IsOptional()
  @IsString()
  conditionId?: string;

  @ApiPropertyOptional({ description: "Filtrar por ID de talla" })
  @IsOptional()
  @IsString()
  sizeId?: string;

  @ApiPropertyOptional({ description: "Filtrar por ID de color" })
  @IsOptional()
  @IsString()
  colorId?: string;

  @ApiPropertyOptional({ enum: ItemStatus, description: "Filtrar por estado" })
  @IsOptional()
  @IsEnum(ItemStatus)
  status?: ItemStatus;

  @ApiPropertyOptional({ description: "Filtrar por ID de purchase" })
  @IsOptional()
  @IsString()
  purchaseId?: string;
}
