// Interface siguiendo SOLID - Inversión de dependencias
export interface UploadedImage {
  url: string;          // URL pública
  secureUrl: string;    // HTTPS URL
  publicId: string;     // ID único en el storage provider
  sku: string;          // SKU del producto asociado
  width: number;
  height: number;
  format: string;       // jpg, png, webp
  size: number;         // bytes
}

export interface UploadProgress {
  current: number;
  total: number;
  percentage: number;
  currentFile?: string;
}

// Interface principal - Abstracción para cualquier proveedor de storage
export interface IImageStorage {
  /**
   * Sube una sola imagen
   */
  upload(
    image: File,
    sku: string,
    userId: string,
    catalogId: string
  ): Promise<UploadedImage>;

  /**
   * Sube múltiples imágenes en batch con reporte de progreso
   */
  uploadBatch(
    images: Array<{ file: File; sku: string }>,
    userId: string,
    catalogId: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadedImage[]>;

  /**
   * Elimina una imagen
   */
  delete(publicId: string): Promise<void>;

  /**
   * Elimina múltiples imágenes
   */
  deleteBatch(publicIds: string[]): Promise<void>;
}
