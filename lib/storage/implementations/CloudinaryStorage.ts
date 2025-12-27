import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { IImageStorage, UploadedImage, UploadProgress } from '../interfaces/IImageStorage';

/**
 * CloudinaryStorage - Implementación de IImageStorage usando Cloudinary
 * Aplica SRP: Solo maneja upload/delete de imágenes en Cloudinary
 * Aplica DIP: Implementa abstracción IImageStorage
 */
export class CloudinaryStorage implements IImageStorage {
  constructor() {
    // Configurar Cloudinary con variables de entorno
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    console.log('☁️  Cloudinary Configuration:');
    console.log('  - Cloud Name:', cloudName || '❌ MISSING');
    console.log('  - API Key:', apiKey || '❌ MISSING');
    console.log('  - API Secret:', apiSecret ? '✅ configured' : '❌ MISSING');

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });
  }

  /**
   * Sube una sola imagen a Cloudinary
   */
  async upload(
    image: File,
    sku: string,
    userId: string,
    catalogId: string
  ): Promise<UploadedImage> {
    try {
      // Convertir File a base64 para Cloudinary
      const buffer = await image.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      const dataURI = `data:${image.type};base64,${base64}`;

      // Normalizar SKU para usar como public_id
      const normalizedSKU = this.sanitizeSKU(sku);

      // Upload a Cloudinary con optimización agresiva
      const result: UploadApiResponse = await cloudinary.uploader.upload(dataURI, {
        folder: `magia-pdf/${userId}/${catalogId}`,
        public_id: normalizedSKU,
        resource_type: 'image',
        overwrite: true, // Sobreescribir si ya existe
        format: 'webp', // IMPORTANTE: Convertir a WebP en el upload
        transformation: [
          {
            width: 1500, // Ancho máximo 1500px (suficiente para PDFs de alta calidad)
            height: 1500, // Alto máximo 1500px
            crop: 'limit', // Solo redimensionar si es más grande, mantener aspect ratio
            quality: 85, // Calidad 85% (balance perfecto entre tamaño y calidad)
            fetch_format: 'webp', // Forzar WebP
          },
        ],
      });

      return {
        url: result.url,
        secureUrl: result.secure_url,
        publicId: result.public_id,
        sku,
        width: result.width,
        height: result.height,
        format: result.format,
        size: result.bytes,
      };
    } catch (error) {
      // Log detallado del error real
      console.error('❌ Cloudinary upload error for SKU:', sku);
      console.error('Error type:', typeof error);
      console.error('Error details:', error);

      const errorMessage = error instanceof Error
        ? error.message
        : (typeof error === 'object' && error !== null)
          ? JSON.stringify(error)
          : String(error);

      throw new Error(`Error al subir imagen ${sku}: ${errorMessage}`);
    }
  }

  /**
   * Sube múltiples imágenes en batch con control de concurrencia
   */
  async uploadBatch(
    images: Array<{ file: File; sku: string }>,
    userId: string,
    catalogId: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<UploadedImage[]> {
    const results: UploadedImage[] = [];
    const CHUNK_SIZE = 5; // Upload máximo 5 imágenes en paralelo

    for (let i = 0; i < images.length; i += CHUNK_SIZE) {
      const chunk = images.slice(i, i + CHUNK_SIZE);

      // Upload chunk en paralelo
      const chunkResults = await Promise.allSettled(
        chunk.map((img) => this.upload(img.file, img.sku, userId, catalogId))
      );

      // Procesar resultados
      chunkResults.forEach((result, chunkIndex) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          console.error(
            `Error uploading image ${chunk[chunkIndex].sku}:`,
            result.reason
          );
          // Continuar con las demás imágenes aunque alguna falle
        }
      });

      // Reportar progreso
      if (onProgress) {
        const current = Math.min(i + CHUNK_SIZE, images.length);
        const percentage = Math.round((current / images.length) * 100);
        onProgress({
          current,
          total: images.length,
          percentage,
          currentFile: chunk[chunk.length - 1]?.sku,
        });
      }
    }

    return results;
  }

  /**
   * Elimina una imagen de Cloudinary
   */
  async delete(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      throw new Error(
        `Error al eliminar imagen: ${error instanceof Error ? error.message : 'Error desconocido'}`
      );
    }
  }

  /**
   * Elimina múltiples imágenes
   */
  async deleteBatch(publicIds: string[]): Promise<void> {
    try {
      await cloudinary.api.delete_resources(publicIds);
    } catch (error) {
      throw new Error(
        `Error al eliminar imágenes: ${error instanceof Error ? error.message : 'Error desconocido'}`
      );
    }
  }

  /**
   * Sanitiza SKU para usar como public_id en Cloudinary
   * Cloudinary no permite ciertos caracteres
   */
  private sanitizeSKU(sku: string): string {
    return sku
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_') // Solo alfanuméricos, guiones y underscores
      .replace(/_+/g, '_') // Reemplazar múltiples underscores con uno solo
      .toLowerCase();
  }
}
