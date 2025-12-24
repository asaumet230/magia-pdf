import { IImageStorage } from './interfaces/IImageStorage';
import { CloudinaryStorage } from './implementations/CloudinaryStorage';

/**
 * StorageFactory - Factory Pattern para crear storage providers
 * Aplica Open/Closed: Fácil agregar nuevos providers (S3, Railway Volumes, etc.)
 */
export class StorageFactory {
  /**
   * Crea el storage provider configurado
   */
  static create(): IImageStorage {
    const provider = process.env.IMAGE_STORAGE_PROVIDER || 'cloudinary';

    switch (provider) {
      case 'cloudinary':
        return new CloudinaryStorage();

      // Fácil agregar más providers en el futuro
      // case 's3':
      //   return new S3Storage();
      // case 'local':
      //   return new LocalStorage();

      default:
        throw new Error(`Storage provider no soportado: ${provider}`);
    }
  }
}
