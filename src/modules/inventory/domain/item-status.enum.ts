export enum ItemStatus {
  ACQUIRED_STOCK = "ACQUIRED_STOCK",
  AVAILABLE = "AVAILABLE",
  RESERVED = "RESERVED",
  SOLD = "SOLD",
  RETURNED = "RETURNED",
}

const VALID_TRANSITIONS: Record<ItemStatus, ItemStatus[]> = {
  [ItemStatus.ACQUIRED_STOCK]: [ItemStatus.AVAILABLE, ItemStatus.RETURNED],
  [ItemStatus.AVAILABLE]: [ItemStatus.RESERVED, ItemStatus.SOLD, ItemStatus.RETURNED],
  [ItemStatus.RESERVED]: [ItemStatus.AVAILABLE, ItemStatus.SOLD, ItemStatus.RETURNED],
  [ItemStatus.SOLD]: [ItemStatus.RETURNED],
  [ItemStatus.RETURNED]: [],
};

export function isValidTransition(current: ItemStatus, next: ItemStatus): boolean {
  return VALID_TRANSITIONS[current]?.includes(next) ?? false;
}
