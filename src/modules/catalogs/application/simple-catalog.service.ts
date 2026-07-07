import { Injectable, Inject } from "@nestjs/common";
import { PrismaService } from "../../../common/prisma/prisma.service";
import { paginate } from "../../../common/pagination";
import type { PaginatedResponse } from "../../../common/pagination";
import type { CatalogQueryDto } from "../interface/http/dto/catalog-query.dto";
import type { SimpleCatalogEntity } from "../domain/simple-catalog-entity";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PrismaDelegate = Record<string, any> & {
  findMany: (args: any) => Promise<any[]>;
  count: (args: any) => Promise<number>;
  create: (args: any) => Promise<any>;
  update: (args: any) => Promise<any>;
};

/**
 * Servicio CRUD genérico para entidades de catálogo simples.
 *
 * Una sola clase sirve para las 8 entidades que comparten el mismo shape
 * (name, active, displayOrder, metadata). Se parametriza por `delegateKey`
 * (el nombre del modelo en Prisma, ej. "store") y `searchFields` (campos
 * sobre los que aplicar ILIKE).
 *
 * DELETE = soft delete (active=false) para no romper registros históricos.
 */
@Injectable()
export class SimpleCatalogService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private delegate(key: string): PrismaDelegate {
    return this.prisma[key as keyof PrismaService] as unknown as PrismaDelegate;
  }

  async findAll(
    delegateKey: string,
    searchFields: string[],
    query: CatalogQueryDto,
  ): Promise<PaginatedResponse<SimpleCatalogEntity>> {
    const where: Record<string, unknown> = {};

    if (query.active !== undefined) {
      where.active = query.active;
    }

    if (query.search) {
      where.OR = searchFields.map((field) => ({
        [field]: { contains: query.search, mode: "insensitive" },
      }));
    }

    const orderBy = query.sortBy
      ? { [query.sortBy]: query.sortOrder ?? "asc" }
      : { displayOrder: "asc" };

    return paginate<SimpleCatalogEntity>({
      delegate: this.delegate(delegateKey),
      query,
      where,
      orderBy,
    });
  }

  async create(
    delegateKey: string,
    data: Record<string, unknown>,
  ): Promise<SimpleCatalogEntity> {
    return this.delegate(delegateKey).create({ data });
  }

  async update(
    delegateKey: string,
    id: string,
    data: Record<string, unknown>,
  ): Promise<SimpleCatalogEntity> {
    return this.delegate(delegateKey).update({ where: { id }, data });
  }

  async toggleActive(
    delegateKey: string,
    id: string,
    active: boolean,
  ): Promise<SimpleCatalogEntity> {
    return this.delegate(delegateKey).update({ where: { id }, data: { active } });
  }

  /** Soft delete: desactiva en lugar de borrar (preserva integridad histórica). */
  async remove(delegateKey: string, id: string): Promise<SimpleCatalogEntity> {
    return this.delegate(delegateKey).update({ where: { id }, data: { active: false } });
  }
}
