import type { StoredFile } from "../../domain/file";

export interface UploadFile {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface FileStoragePort {
  upload(file: UploadFile, path: string): Promise<StoredFile>;
  download(path: string): Promise<Buffer>;
  delete(path: string): Promise<void>;
  getUrl(path: string): Promise<string>;
}
