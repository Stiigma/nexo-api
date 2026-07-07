import { Module } from "@nestjs/common";
import { IdentityModule } from "../identity/identity.module";
import { ItemsController } from "./interface/http/items.controller";
import { PurchasesController } from "./interface/http/purchases.controller";
import { ItemService } from "./application/item.service";
import { PrismaInventoryRepository } from "./infrastructure/repositories/prisma-inventory.repository";
import { INVENTORY_REPOSITORY } from "./application/tokens";
import { PrismaService } from "../../common/prisma/prisma.service";

@Module({
  imports: [IdentityModule],
  controllers: [ItemsController, PurchasesController],
  providers: [
    ItemService,
    {
      provide: INVENTORY_REPOSITORY,
      useFactory: (prisma: PrismaService) => new PrismaInventoryRepository(prisma),
      inject: [PrismaService],
    },
  ],
  exports: [INVENTORY_REPOSITORY],
})
export class InventoryModule {}
