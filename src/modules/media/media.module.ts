import { Module, DynamicModule } from "@nestjs/common";
import { FILE_STORAGE } from "./application/tokens";
import { AzureBlobStorageAdapter } from "./infrastructure/adapters/azure-blob-storage.adapter";
import { LocalStorageAdapter } from "./infrastructure/adapters/local-storage.adapter";
import { MediaController } from "./interface/http/media.controller";
import { IdentityModule } from "../identity/identity.module";

@Module({})
export class MediaModule {
  static forRoot(): DynamicModule {
    const provider =
      process.env["STORAGE_PROVIDER"] === "local"
        ? new LocalStorageAdapter()
        : new AzureBlobStorageAdapter();

    return {
      module: MediaModule,
      imports: [IdentityModule],
      controllers: [MediaController],
      providers: [{ provide: FILE_STORAGE, useValue: provider }],
      exports: [FILE_STORAGE],
    };
  }
}
