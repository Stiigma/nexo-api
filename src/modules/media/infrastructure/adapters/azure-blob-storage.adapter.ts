import {
  BlobServiceClient,
  generateBlobSASQueryParameters,
  StorageSharedKeyCredential,
  BlobSASPermissions,
  SASProtocol,
} from "@azure/storage-blob";
import type { FileStoragePort, UploadFile } from "../../application/ports/file-storage.port";
import type { StoredFile } from "../../domain/file";

export class AzureBlobStorageAdapter implements FileStoragePort {
  private readonly client: BlobServiceClient;
  private readonly containerName: string;
  private readonly sasExpiryHours: number;

  constructor() {
    const connectionString = process.env["AZURE_STORAGE_CONNECTION_STRING"];
    if (!connectionString) {
      throw new Error("AZURE_STORAGE_CONNECTION_STRING no configurada");
    }
    this.client = BlobServiceClient.fromConnectionString(connectionString);
    this.containerName =
      process.env["AZURE_STORAGE_CONTAINER_NAME"] ?? "nexo-photos";
    this.sasExpiryHours =
      Number(process.env["AZURE_SAS_EXPIRY_HOURS"]) || 168;
  }

  private container() {
    return this.client.getContainerClient(this.containerName);
  }

  async upload(file: UploadFile, path: string): Promise<StoredFile> {
    const blockBlobClient = this.container().getBlockBlobClient(path);
    await blockBlobClient.uploadData(file.buffer, {
      blobHTTPHeaders: { blobContentType: file.mimeType },
    });
    const url = await this.getUrl(path);
    return {
      path,
      url,
      mimeType: file.mimeType,
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
  }

  async download(path: string): Promise<Buffer> {
    const blockBlobClient = this.container().getBlockBlobClient(path);
    return blockBlobClient.downloadToBuffer();
  }

  async delete(path: string): Promise<void> {
    const blockBlobClient = this.container().getBlockBlobClient(path);
    await blockBlobClient.deleteIfExists();
  }

  async getUrl(path: string): Promise<string> {
    const blockBlobClient = this.container().getBlockBlobClient(path);
    const exists = await blockBlobClient.exists();
    if (!exists) throw new Error(`Blob not found: ${path}`);

    const now = new Date();
    const expiresOn = new Date(
      now.getTime() + this.sasExpiryHours * 3600000,
    );

    const connectionString =
      process.env["AZURE_STORAGE_CONNECTION_STRING"] ?? "";
    const accountName =
      connectionString.match(/AccountName=([^;]+)/)?.[1] ?? "";
    const accountKey =
      connectionString.match(/AccountKey=([^;]+)/)?.[1] ?? "";
    const credential = new StorageSharedKeyCredential(
      accountName,
      accountKey,
    );

    const sasToken = generateBlobSASQueryParameters(
      {
        containerName: this.containerName,
        blobName: path,
        permissions: BlobSASPermissions.parse("r"),
        startsOn: now,
        expiresOn,
        protocol: SASProtocol.Https,
      },
      credential,
    ).toString();

    return `${blockBlobClient.url}?${sasToken}`;
  }
}
