import { PartialType } from "@nestjs/swagger";
import { CreateSimpleCatalogDto } from "./create-simple-catalog.dto";

/** DTO para actualizar una entidad de catálogo simple (todos los campos opcionales). */
export class UpdateSimpleCatalogDto extends PartialType(CreateSimpleCatalogDto) {}
