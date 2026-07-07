import { Module } from "@nestjs/common";
import { PrismaModule } from "./common/prisma/prisma.module";
import { IdentityModule } from "./modules/identity/identity.module";
import { CatalogsModule } from "./modules/catalogs/catalogs.module";
import { InventoryModule } from "./modules/inventory/inventory.module";
import { MediaModule } from "./modules/media/media.module";

@Module({
  imports: [PrismaModule, IdentityModule, CatalogsModule, InventoryModule, MediaModule.forRoot()]
})
export class AppModule {}
