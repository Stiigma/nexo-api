import {
  Controller,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Inject,
  ParseFilePipe,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { SessionAuthGuard } from "../../../identity/interface/http/guards/session-auth.guard";
import { PermissionGuard } from "../../../identity/interface/http/guards/permission.guard";
import { RequirePermissions } from "../../../identity/interface/http/decorators/require-permissions.decorator";
import { Permission } from "../../../identity/domain/permission";
import { FILE_STORAGE } from "../../application/tokens";
import type { FileStoragePort } from "../../application/ports/file-storage.port";
import { PhotoFileValidator, MAX_FILE_SIZE } from "./dto/upload-file.dto";
import * as path from "path";

@Controller("media")
@UseGuards(SessionAuthGuard)
export class MediaController {
  constructor(
    @Inject(FILE_STORAGE) private readonly storage: FileStoragePort,
  ) {}

  @Post("upload")
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  @UseInterceptors(FileInterceptor("file"))
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new PhotoFileValidator({ maxSize: MAX_FILE_SIZE }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const ext = path.extname(file.originalname).toLowerCase();
    const destPath = `uploads/${Date.now()}_${Math.random().toString(36).slice(2)}${ext}`;

    const result = await this.storage.upload(
      {
        buffer: file.buffer,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      },
      destPath,
    );

    return {
      path: result.path,
      url: result.url,
      mimeType: result.mimeType,
      size: result.size,
    };
  }
}
