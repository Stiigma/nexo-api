import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../common/prisma/prisma.service";
import { paginate, type PaginatedResponse, type PaginatedQueryDto } from "../../../../common/pagination";
import type { InventoryRepository, ItemFilters, BrandRef, CategoryRef } from "../../application/ports/inventory-repository";
import type { ItemEntity } from "../../domain/item";
import type { PurchaseEntity } from "../../domain/purchase";

@Injectable()
export class PrismaInventoryRepository implements InventoryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findItems(
    query: PaginatedQueryDto,
    filters: ItemFilters,
  ): Promise<PaginatedResponse<ItemEntity>> {
    const where: Record<string, unknown> = {};

    if (filters.brandId) where.brandId = filters.brandId;
    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.conditionId) where.conditionId = filters.conditionId;
    if (filters.sizeId) where.sizeId = filters.sizeId;
    if (filters.colorId) where.colorId = filters.colorId;
    if (filters.status) where.status = filters.status;
    if (filters.purchaseId) where.purchaseId = filters.purchaseId;

    const orderBy = query.sortBy
      ? { [query.sortBy]: query.sortOrder ?? "asc" }
      : { createdAt: "desc" as const };

    return paginate<ItemEntity>({
      delegate: this.prisma.item,
      query,
      where,
      orderBy,
      include: {
        brand: true,
        category: true,
        condition: true,
        size: true,
        color: true,
        purchase: { include: { store: true } },
        photos: true,
      },
    });
  }

  async findItemById(id: string): Promise<ItemEntity | null> {
    return this.prisma.item.findUnique({
      where: { id },
      include: {
        brand: true,
        category: true,
        condition: true,
        size: true,
        color: true,
        purchase: { include: { store: true } },
        photos: true,
      },
    }) as unknown as ItemEntity | null;
  }

  async findItemByInternalCode(internalCode: string): Promise<ItemEntity | null> {
    return this.prisma.item.findUnique({
      where: { internalCode },
      include: {
        brand: true,
        category: true,
        condition: true,
        size: true,
        color: true,
        purchase: { include: { store: true } },
        photos: true,
      },
    }) as unknown as ItemEntity | null;
  }

  async createItem(data: Omit<ItemEntity, "id" | "createdAt" | "updatedAt">): Promise<ItemEntity> {
    return this.prisma.item.create({
      data: data as any,
      include: {
        brand: true,
        category: true,
        condition: true,
        size: true,
        color: true,
        purchase: { include: { store: true } },
        photos: true,
      },
    }) as unknown as ItemEntity;
  }

  async updateItem(id: string, data: Partial<ItemEntity>): Promise<ItemEntity> {
    return this.prisma.item.update({
      where: { id },
      data: data as any,
      include: {
        brand: true,
        category: true,
        condition: true,
        size: true,
        color: true,
        purchase: { include: { store: true } },
        photos: true,
      },
    }) as unknown as ItemEntity;
  }

  async removeItem(id: string): Promise<ItemEntity> {
    return this.prisma.item.delete({
      where: { id },
      include: {
        brand: true,
        category: true,
        condition: true,
        size: true,
        color: true,
        purchase: { include: { store: true } },
        photos: true,
      },
    }) as unknown as ItemEntity;
  }

  async findBrandById(id: string): Promise<BrandRef | null> {
    return this.prisma.brand.findUnique({ where: { id }, select: { id: true, name: true } });
  }

  async findCategoryById(id: string): Promise<CategoryRef | null> {
    return this.prisma.category.findUnique({ where: { id }, select: { id: true, name: true } });
  }

  // ── Purchases ──

  async findPurchases(query: PaginatedQueryDto): Promise<PaginatedResponse<PurchaseEntity>> {
    const orderBy = query.sortBy
      ? { [query.sortBy]: query.sortOrder ?? "asc" }
      : { tripDate: "desc" as const };

    return paginate<PurchaseEntity>({
      delegate: this.prisma.purchase,
      query,
      where: {},
      orderBy,
      include: { store: true, items: true },
    });
  }

  async findPurchaseById(id: string): Promise<PurchaseEntity | null> {
    return this.prisma.purchase.findUnique({
      where: { id },
      include: { store: true, items: true },
    }) as unknown as PurchaseEntity | null;
  }

  async createPurchase(data: Omit<PurchaseEntity, "id" | "createdAt" | "updatedAt">): Promise<PurchaseEntity> {
    return this.prisma.purchase.create({
      data: data as any,
      include: { store: true, items: true },
    }) as unknown as PurchaseEntity;
  }

  async updatePurchase(id: string, data: Partial<PurchaseEntity>): Promise<PurchaseEntity> {
    return this.prisma.purchase.update({
      where: { id },
      data: data as any,
      include: { store: true, items: true },
    }) as unknown as PurchaseEntity;
  }

  async removePurchase(id: string): Promise<PurchaseEntity> {
    return this.prisma.purchase.delete({
      where: { id },
      include: { store: true, items: true },
    }) as unknown as PurchaseEntity;
  }
}
