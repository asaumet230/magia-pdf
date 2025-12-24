/**
 * SKUNormalizer - Utility para normalizar SKUs
 * Single Responsibility: Solo normalización de strings
 */
export class SKUNormalizer {
  /**
   * Normaliza un SKU para comparación
   * Remueve espacios, guiones, puntos, convierte a minúsculas
   */
  static normalize(sku: string): string {
    if (!sku) return '';

    return sku
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '') // Solo alfanuméricos
      .replace(/\s+/g, ''); // Remover espacios múltiples
  }

  /**
   * Compara dos SKUs normalizados
   */
  static areEqual(sku1: string, sku2: string): boolean {
    return this.normalize(sku1) === this.normalize(sku2);
  }

  /**
   * Extrae SKU del nombre de archivo
   * Ejemplo: "REF-12345.jpg" -> "REF-12345"
   */
  static extractFromFilename(filename: string): string {
    // Remover extensión
    const withoutExt = filename.replace(/\.(jpg|jpeg|png|webp|gif)$/i, '');
    return withoutExt.trim();
  }
}
