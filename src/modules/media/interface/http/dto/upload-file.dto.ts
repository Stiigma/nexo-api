/// <reference types="multer" />

import { FileValidator } from "@nestjs/common";

export const MAX_FILE_SIZE = 5 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_EXTENSIONS = /\.(jpeg|jpg|png|webp)$/i;

export class PhotoFileValidator extends FileValidator<
  { maxSize: number },
  Express.Multer.File
> {
  isValid(file?: Express.Multer.File): boolean {
    if (!file) return false;
    const validMime = ALLOWED_MIME_TYPES.includes(file.mimetype);
    const validExt = ALLOWED_EXTENSIONS.test(file.originalname);
    const validSize = file.size <= this.validationOptions.maxSize;
    return validMime && validExt && validSize;
  }

  buildErrorMessage(file?: Express.Multer.File): string {
    if (!file) return "No se recibió ningún archivo.";
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return `Formato no permitido: ${file.mimetype}. Solo JPEG, PNG, WebP.`;
    }
    if (file.size > this.validationOptions.maxSize) {
      return `Archivo demasiado grande: ${(file.size / 1024 / 1024).toFixed(1)} MB. Máximo 5 MB.`;
    }
    return "Archivo inválido.";
  }
}
