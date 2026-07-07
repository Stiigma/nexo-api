import { ApiProperty } from "@nestjs/swagger";

export class PaginationMeta {
  @ApiProperty({ description: "Total de registros" })
  total!: number;

  @ApiProperty({ description: "Página actual" })
  page!: number;

  @ApiProperty({ description: "Resultados por página" })
  limit!: number;

  @ApiProperty({ description: "Total de páginas" })
  totalPages!: number;

  @ApiProperty({ description: "¿Hay página siguiente?" })
  hasNext!: boolean;

  @ApiProperty({ description: "¿Hay página anterior?" })
  hasPrevious!: boolean;
}

export class PaginatedResponse<T> {
  @ApiProperty({ isArray: true, description: "Datos de la página actual" })
  data!: T[];

  @ApiProperty({ type: PaginationMeta, description: "Metadatos de paginación" })
  meta!: PaginationMeta;
}
