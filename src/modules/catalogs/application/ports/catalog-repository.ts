import type { PaginatedResponse } from "../../../../common/pagination";
import type { PaginatedQueryDto } from "../../../../common/pagination";
import type { ClothingTypeEntity } from "../../domain/clothing-type";

export interface ClothingTypeFilters {
  sectionId?: string;
  active?: boolean;
  search?: string;
}

export interface CatalogRepository {
  findClothingTypes(
    query: PaginatedQueryDto,
    filters: ClothingTypeFilters,
  ): Promise<PaginatedResponse<ClothingTypeEntity>>;
}
