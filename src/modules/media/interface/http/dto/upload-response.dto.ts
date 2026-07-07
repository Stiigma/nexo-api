import { ApiProperty } from "@nestjs/swagger";

export class UploadResponseDto {
  @ApiProperty({ example: "uploads/1625000000_abc123.jpeg" })
  path!: string;

  @ApiProperty({
    example:
      "https://nexostorage.blob.core.windows.net/nexo-photos/uploads/1625000000_abc123.jpeg?sas=...",
  })
  url!: string;

  @ApiProperty({ example: "image/jpeg" })
  mimeType!: string;

  @ApiProperty({ example: 245000 })
  size!: number;
}
