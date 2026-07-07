import { PaginatedQueryDto } from "./paginated-query.dto";
import { PaginatedResponse } from "./paginated-response.dto";

export interface PaginateParams {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delegate: {
    findMany: (args: any) => Promise<any[]>;
    count: (args: any) => Promise<number>;
  };
  query: PaginatedQueryDto;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  where?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  orderBy?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  include?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  select?: any;
}

/**
 * Ejecuta una consulta paginada contra cualquier delegate de Prisma.
 *
 * Corre `findMany` y `count` en paralelo. Aplica el hard limit de 100
 * items por página definido por {@link PaginatedQueryDto}.
 *
 * @example
 * ```ts
 * const result = await paginate<ClothingTypeDto>({
 *   delegate: this.prisma.clothingType,
 *   query: { page: 1, limit: 20 },
 *   where: { active: true },
 *   orderBy: { displayOrder: "asc" },
 *   include: { section: true },
 * });
 * ```
 */
export async function paginate<T>(params: PaginateParams): Promise<PaginatedResponse<T>> {
  const { delegate, query, where, orderBy, include, select } = params;
  const page = Number(query.page) || 1;
  const limit = Math.min(Number(query.limit) || 20, 100);
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    delegate.findMany({ skip, take: limit, where, orderBy, include, select }),
    delegate.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: data as T[],
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    },
  };
}
