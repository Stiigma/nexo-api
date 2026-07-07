import * as fs from "fs/promises";
import * as path from "path";
import type { FileStoragePort, UploadFile } from "../../application/ports/file-storage.port";
import type { StoredFile } from "../../domain/file";

export class LocalStorageAdapter implements FileStoragePort {
  private readonly basePath: string;

  constructor() {
    this.basePath =
      process.env["LOCAL_STORAGE_PATH"] ??
      path.resolve(process.cwd(), "storage", "photos");
  }

  async upload(file: UploadFile, destPath: string): Promise<StoredFile> {
    const fullPath = path.join(this.basePath, destPath);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, file.buffer);
    return {
      path: destPath,
      url: `/storage/photos/${destPath}`,
      mimeType: file.mimeType,
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
  }

  async download(destPath: string): Promise<Buffer> {
    return fs.readFile(path.join(this.basePath, destPath));
  }

  async delete(destPath: string): Promise<void> {
    await fs.unlink(path.join(this.basePath, destPath)).catch(() => {});
  }

  async getUrl(destPath: string): Promise<string> {
    return `/storage/photos/${destPath}`;
  }
}
