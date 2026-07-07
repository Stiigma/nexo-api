import { IsOptional, IsBoolean } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { PaginatedQueryDto } from "../../../../../common/pagination/paginated-query.dto";

/** Query params comunes para cualquier catálogo simple. */
export class CatalogQueryDto extends PaginatedQueryDto {
  @ApiPropertyOptional({ description: "Filtrar por estado activo/inactivo" })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  active?: boolean;
}
