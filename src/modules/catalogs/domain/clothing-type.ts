import type { ClothingSectionEntity } from "./clothing-section";

export interface ClothingTypeEntity {
  id: string;
  sectionId: string;
  nameEn: string;
  nameEs: string;
  displayOrder: number;
  active: boolean;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
  section?: ClothingSectionEntity;
}
