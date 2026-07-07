import { Module } from "@nestjs/common";
import { IdentityModule } from "../identity/identity.module";
import { ClothingTypesController } from "./interface/http/clothing-types.controller";
import { StoresController } from "./interface/http/controllers/stores.controller";
import { ColorsController } from "./interface/http/controllers/colors.controller";
import {
  BrandsController,
  CategoriesController,
  SizesController,
  ConditionsController,
  PaymentMethodsController,
  ExpenseTypesController,
  DifferenceReasonsController,
} from "./interface/http/controllers/simple-catalog-controllers";
import { SimpleCatalogService } from "./application/simple-catalog.service";
import { PrismaCatalogRepository } from "./infrastructure/repositories/prisma-catalog.repository";
import { CATALOG_REPOSITORY } from "./application/tokens";
import { PrismaService } from "../../common/prisma/prisma.service";

@Module({
  imports: [IdentityModule],
  controllers: [
    ClothingTypesController,
    StoresController,
    ColorsController,
    BrandsController,
    CategoriesController,
    SizesController,
    ConditionsController,
    PaymentMethodsController,
    ExpenseTypesController,
    DifferenceReasonsController,
  ],
  providers: [
    SimpleCatalogService,
    {
      provide: CATALOG_REPOSITORY,
      useFactory: (prisma: PrismaService) => new PrismaCatalogRepository(prisma),
      inject: [PrismaService],
    },
  ],
  exports: [CATALOG_REPOSITORY],
})
export class CatalogsModule {}
