export interface PurchaseEntity {
  id: string;
  tripDate: Date;
  storeId: string | null;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}
