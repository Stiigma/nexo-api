import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../common/prisma/prisma.service";
import { paginate, type PaginatedResponse, type PaginatedQueryDto } from "../../../../common/pagination";
import type { CatalogRepository, ClothingTypeFilters } from "../../application/ports/catalog-repository";
import type { ClothingTypeEntity } from "../../domain/clothing-type";

// ── Search note ─────────────────────────────────────────────────────
// `mode: "insensitive"` uses PostgreSQL ILIKE, which is acceptable for
// catalog-scale data (<10K rows). When inventory filtering is added in
// F6, consider adding `pg_trgm` indexes for large text searches.
// ─────────────────────────────────────────────────────────────────────

@Injectable()
export class PrismaCatalogRepository implements CatalogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findClothingTypes(
    query: PaginatedQueryDto,
    filters: ClothingTypeFilters,
  ): Promise<PaginatedResponse<ClothingTypeEntity>> {
    const where: Record<string, unknown> = {};

    if (filters.sectionId) {
      where.sectionId = filters.sectionId;
    }

    if (filters.active !== undefined) {
      where.active = filters.active;
    }

    if (filters.search) {
      where.OR = [
        { nameEn: { contains: filters.search, mode: "insensitive" } },
        { nameEs: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const orderBy = query.sortBy
      ? { [query.sortBy]: query.sortOrder ?? "asc" }
      : { displayOrder: "asc" as const };

    return paginate<ClothingTypeEntity>({
      delegate: this.prisma.clothingType,
      query,
      where,
      orderBy,
      include: { section: true },
    });
  }
}
