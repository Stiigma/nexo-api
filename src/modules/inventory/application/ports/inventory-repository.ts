import type { PaginatedResponse, PaginatedQueryDto } from "../../../../common/pagination";
import type { ItemEntity } from "../../domain/item";
import type { PurchaseEntity } from "../../domain/purchase";

export interface ItemFilters {
  brandId?: string;
  categoryId?: string;
  conditionId?: string;
  sizeId?: string;
  colorId?: string;
  status?: string;
  purchaseId?: string;
}

export interface BrandRef {
  id: string;
  name: string;
}

export interface CategoryRef {
  id: string;
  name: string;
}

export interface InventoryRepository {
  findItems(
    query: PaginatedQueryDto,
    filters: ItemFilters,
  ): Promise<PaginatedResponse<ItemEntity>>;

  findItemById(id: string): Promise<ItemEntity | null>;

  findItemByInternalCode(internalCode: string): Promise<ItemEntity | null>;

  createItem(data: Omit<ItemEntity, "id" | "createdAt" | "updatedAt">): Promise<ItemEntity>;

  updateItem(id: string, data: Partial<ItemEntity>): Promise<ItemEntity>;

  removeItem(id: string): Promise<ItemEntity>;

  findBrandById(id: string): Promise<BrandRef | null>;

  findCategoryById(id: string): Promise<CategoryRef | null>;

  findPurchases(query: PaginatedQueryDto): Promise<PaginatedResponse<PurchaseEntity>>;

  findPurchaseById(id: string): Promise<PurchaseEntity | null>;

  createPurchase(data: Omit<PurchaseEntity, "id" | "createdAt" | "updatedAt">): Promise<PurchaseEntity>;

  updatePurchase(id: string, data: Partial<PurchaseEntity>): Promise<PurchaseEntity>;

  removePurchase(id: string): Promise<PurchaseEntity>;
}
