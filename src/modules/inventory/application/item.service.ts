import { Injectable, Inject, BadRequestException, NotFoundException } from "@nestjs/common";
import { INVENTORY_REPOSITORY } from "./tokens";
import type { InventoryRepository, ItemFilters } from "./ports/inventory-repository";
import type { PaginatedResponse, PaginatedQueryDto } from "../../../common/pagination";
import type { ItemEntity } from "../domain/item";
import type { PurchaseEntity } from "../domain/purchase";
import { isValidTransition, ItemStatus } from "../domain/item-status.enum";

@Injectable()
export class ItemService {
  constructor(
    @Inject(INVENTORY_REPOSITORY)
    private readonly repo: InventoryRepository,
  ) {}

  async findByFilters(
    query: PaginatedQueryDto,
    filters: ItemFilters,
  ): Promise<PaginatedResponse<ItemEntity>> {
    return this.repo.findItems(query, filters);
  }

  async findById(id: string): Promise<ItemEntity> {
    const item = await this.repo.findItemById(id);
    if (!item) {
      throw new NotFoundException(`Item ${id} not found`);
    }
    return item;
  }

  async findByInternalCode(internalCode: string): Promise<ItemEntity> {
    const item = await this.repo.findItemByInternalCode(internalCode);
    if (!item) {
      throw new NotFoundException(`Item with internalCode ${internalCode} not found`);
    }
    return item;
  }

  async create(data: Omit<ItemEntity, "id" | "createdAt" | "updatedAt">): Promise<ItemEntity> {
    if (!data.productName || data.productName.trim() === "") {
      data.productName = await this.deriveProductName(data.brandId, data.categoryId);
    }

    if (data.status) {
      if (!isValidTransition(ItemStatus.ACQUIRED_STOCK, data.status)) {
        throw new BadRequestException(
          `Cannot create item with status ${data.status}. New items must start as ACQUIRED_STOCK or AVAILABLE.`,
        );
      }
    }

    return this.repo.createItem(data);
  }

  async update(id: string, data: Partial<ItemEntity>): Promise<ItemEntity> {
    const item = await this.findById(id);

    if (data.status && data.status !== item.status) {
      if (!isValidTransition(item.status, data.status)) {
        throw new BadRequestException(
          `Invalid status transition from ${item.status} to ${data.status}`,
        );
      }
    }

    if (data.productName !== undefined && (!data.productName || data.productName.trim() === "")) {
      const brandId = data.brandId ?? item.brandId;
      const categoryId = data.categoryId ?? item.categoryId;
      data.productName = await this.deriveProductName(brandId, categoryId);
    }

    return this.repo.updateItem(id, data);
  }

  async remove(id: string): Promise<ItemEntity> {
    await this.findById(id);
    return this.repo.removeItem(id);
  }

  private async deriveProductName(brandId: string, categoryId: string): Promise<string> {
    const brand = await this.repo.findBrandById(brandId);
    const category = await this.repo.findCategoryById(categoryId);
    const brandName = brand?.name ?? "Item";
    const catName = category?.name ?? "";
    return `${brandName} ${catName}`.trim();
  }

  // ── Purchases ──

  async findPurchases(query: PaginatedQueryDto): Promise<PaginatedResponse<PurchaseEntity>> {
    return this.repo.findPurchases(query);
  }

  async findPurchaseById(id: string): Promise<PurchaseEntity> {
    const purchase = await this.repo.findPurchaseById(id);
    if (!purchase) {
      throw new NotFoundException(`Purchase ${id} not found`);
    }
    return purchase;
  }

  async createPurchase(data: Omit<PurchaseEntity, "id" | "createdAt" | "updatedAt">): Promise<PurchaseEntity> {
    return this.repo.createPurchase(data);
  }

  async updatePurchase(id: string, data: Partial<PurchaseEntity>): Promise<PurchaseEntity> {
    await this.findPurchaseById(id);
    return this.repo.updatePurchase(id, data);
  }

  async removePurchase(id: string): Promise<PurchaseEntity> {
    await this.findPurchaseById(id);
    return this.repo.removePurchase(id);
  }

  async findItemsByPurchase(purchaseId: string, query: PaginatedQueryDto): Promise<PaginatedResponse<ItemEntity>> {
    await this.findPurchaseById(purchaseId);
    return this.repo.findItems(query, { purchaseId });
  }
}
