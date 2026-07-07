import { IsOptional, IsUUID, IsBoolean } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { PaginatedQueryDto } from "../../../../../common/pagination/paginated-query.dto";

export class ClothingTypeQueryDto extends PaginatedQueryDto {
  @ApiPropertyOptional({ description: "Filtrar por sección (UUID)" })
  @IsOptional()
  @IsUUID("4")
  sectionId?: string;

  @ApiPropertyOptional({ description: "Filtrar por estado activo/inactivo" })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  active?: boolean;
}
