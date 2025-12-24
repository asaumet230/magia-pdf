/**
 * Image Validator
 * Valida imágenes antes de procesarlas
 */

export interface ImageValidationResult {
  isValid: boolean;
  errors: string[];
}

export class ImageValidator {
  private static readonly MAX_IMAGE_SIZE_MB = 5;
  private static readonly MAX_IMAGES = 500;
  private static readonly ALLOWED_FORMATS = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  private static readonly ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

  /**
   * Valida una sola imagen
   */
  static validateSingle(file: File): ImageValidationResult {
    const errors: string[] = [];

    // 1. Validar tipo de archivo
    if (!this.ALLOWED_FORMATS.includes(file.type)) {
      errors.push(
        `Formato de imagen no válido: ${file.name}. Solo se aceptan: JPG, PNG, WEBP`
      );
    }

    // 2. Validar extensión
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!this.ALLOWED_EXTENSIONS.includes(extension)) {
      errors.push(
        `Extensión no válida: ${file.name}. Solo se aceptan: ${this.ALLOWED_EXTENSIONS.join(', ')}`
      );
    }

    // 3. Validar tamaño
    const maxBytes = this.MAX_IMAGE_SIZE_MB * 1024 * 1024;
    if (file.size > maxBytes) {
      errors.push(
        `Imagen muy grande: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB). Máximo: ${this.MAX_IMAGE_SIZE_MB}MB`
      );
    }

    // 4. Validar que no esté vacía
    if (file.size === 0) {
      errors.push(`Imagen vacía: ${file.name}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Valida múltiples imágenes
   */
  static validateMultiple(files: File[]): ImageValidationResult {
    const errors: string[] = [];

    // 1. Validar cantidad
    if (files.length > this.MAX_IMAGES) {
      errors.push(
        `Demasiadas imágenes. Máximo permitido: ${this.MAX_IMAGES}. Cantidad seleccionada: ${files.length}`
      );
      // Retornar inmediatamente si excede el límite
      return { isValid: false, errors };
    }

    // 2. Validar cada imagen
    const invalidFiles: string[] = [];
    files.forEach((file) => {
      const result = this.validateSingle(file);
      if (!result.isValid) {
        invalidFiles.push(file.name);
        errors.push(...result.errors);
      }
    });

    // 3. Detectar nombres duplicados
    const fileNames = files.map((f) => f.name.toLowerCase());
    const duplicates = fileNames.filter((name, index) => fileNames.indexOf(name) !== index);
    if (duplicates.length > 0) {
      errors.push(`Imágenes duplicadas: ${[...new Set(duplicates)].join(', ')}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Valida que el nombre del archivo sea válido como SKU
   */
  static validateSKUFromFilename(filename: string): ImageValidationResult {
    const errors: string[] = [];

    // Extraer nombre sin extensión
    const nameWithoutExt = filename.replace(/\.(jpg|jpeg|png|webp)$/i, '');

    // Validar que no esté vacío
    if (!nameWithoutExt || nameWithoutExt.trim() === '') {
      errors.push(`Nombre de archivo inválido: ${filename}. El nombre no puede estar vacío.`);
    }

    // Validar que no tenga solo espacios o caracteres especiales
    const cleaned = nameWithoutExt.replace(/[^a-zA-Z0-9]/g, '');
    if (cleaned === '') {
      errors.push(
        `Nombre de archivo inválido: ${filename}. Debe contener al menos un carácter alfanumérico.`
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Obtiene el tamaño máximo permitido en MB
   */
  static getMaxSizeMB(): number {
    return this.MAX_IMAGE_SIZE_MB;
  }

  /**
   * Obtiene la cantidad máxima de imágenes
   */
  static getMaxImages(): number {
    return this.MAX_IMAGES;
  }

  /**
   * Obtiene los formatos permitidos
   */
  static getAllowedFormats(): string[] {
    return this.ALLOWED_EXTENSIONS;
  }
}
