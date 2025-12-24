import { IFileParser } from './interfaces/IFileParser';
import { ExcelParser } from './implementations/ExcelParser';

/**
 * FileParserFactory - Factory Pattern
 * Crea el parser adecuado según el tipo de archivo
 * Aplica Open/Closed Principle: fácil agregar nuevos parsers sin modificar código existente
 */
export class FileParserFactory {
  /**
   * Crea un parser basándose en la extensión del archivo
   */
  static create(filename: string): IFileParser {
    const extension = filename.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'xlsx':
      case 'xls':
      case 'csv':
        return new ExcelParser();

      // Fácil agregar más parsers en el futuro
      // case 'json':
      //   return new JSONParser();

      default:
        throw new Error(
          `Formato de archivo no soportado: ${extension}. Use .xlsx, .xls o .csv`
        );
    }
  }

  /**
   * Valida si un archivo es soportado
   */
  static isSupported(filename: string): boolean {
    const extension = filename.split('.').pop()?.toLowerCase();
    return ['xlsx', 'xls', 'csv'].includes(extension || '');
  }

  /**
   * Retorna las extensiones soportadas
   */
  static getSupportedExtensions(): string[] {
    return ['.xlsx', '.xls', '.csv'];
  }
}
