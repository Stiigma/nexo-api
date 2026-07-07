export class ItemDto {
  id!: string;
  internalCode!: string;
  productName!: string | null;
  brandId!: string;
  categoryId!: string;
  conditionId!: string;
  sizeId!: string | null;
  colorId!: string | null;
  purchaseId!: string | null;
  status!: string;
  physicalLocation!: string | null;
  costCurrency!: string;
  costAmount!: number;
  costMxnEq!: number | null;
  exchangeRate!: number | null;
  targetPriceMxn!: number | null;
  minPriceMxn!: number | null;
  notes!: string | null;
  createdAt!: string;
  updatedAt!: string;
}
