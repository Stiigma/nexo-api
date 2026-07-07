/** Entidad base común a todos los catálogos simples. */
export interface SimpleCatalogEntity {
  id: string;
  name: string;
  active: boolean;
  displayOrder: number;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}
