/**
 * CSV File Validator
 * Valida archivos CSV/Excel antes de procesarlos
 */

export interface FileValidationResult {
  isValid: boolean;
  errors: string[];
}

export class CSVFileValidator {
  private static readonly MAX_FILE_SIZE_MB = 10;
  private static readonly ALLOWED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];
  private static readonly ALLOWED_MIME_TYPES = [
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];

  /**
   * Valida un archivo CSV/Excel
   */
  static validate(file: File): FileValidationResult {
    const errors: string[] = [];

    // 1. Validar que exista el archivo
    if (!file) {
      errors.push('No se ha seleccionado ningún archivo');
      return { isValid: false, errors };
    }

    // 2. Validar extensión
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!this.ALLOWED_EXTENSIONS.includes(extension)) {
      errors.push(
        `Formato de archivo no válido. Solo se aceptan: ${this.ALLOWED_EXTENSIONS.join(', ')}`
      );
    }

    // 3. Validar MIME type
    if (
      !this.ALLOWED_MIME_TYPES.includes(file.type) &&
      file.type !== '' // Algunos browsers no envían MIME type para CSV
    ) {
      errors.push('Tipo de archivo no válido');
    }

    // 4. Validar tamaño
    const maxBytes = this.MAX_FILE_SIZE_MB * 1024 * 1024;
    if (file.size > maxBytes) {
      errors.push(
        `El archivo es muy grande. Tamaño máximo: ${this.MAX_FILE_SIZE_MB}MB. Tamaño actual: ${(file.size / 1024 / 1024).toFixed(2)}MB`
      );
    }

    // 5. Validar que no esté vacío
    if (file.size === 0) {
      errors.push('El archivo está vacío');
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
    return this.MAX_FILE_SIZE_MB;
  }

  /**
   * Obtiene las extensiones permitidas
   */
  static getAllowedExtensions(): string[] {
    return this.ALLOWED_EXTENSIONS;
  }
}
