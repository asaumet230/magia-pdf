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
   * Ejemplo: "251S62-mixtos.webp" -> "251S62" (ignora sufijos descriptivos)
   * Ejemplo: "SKU123-Verde.png" -> "SKU123" (ignora colores/variantes)
   */
  static extractFromFilename(filename: string): string {
    // Remover extensión
    let withoutExt = filename.replace(/\.(jpg|jpeg|png|webp|gif)$/i, '');

    // Detectar patrones comunes de sufijos descriptivos después de guiones
    // Ejemplos: "SKU-color", "SKU-variante", "SKU-descripcion"
    const descriptiveSuffixes = [
      // Colores en español
      /-(rojo|azul|verde|amarillo|negro|blanco|gris|rosa|morado|naranja|cafe|beige|dorado|plateado|mixtos?|multicolor)/i,
      // Colores en inglés
      /-(red|blue|green|yellow|black|white|gray|grey|pink|purple|orange|brown|gold|silver|mixed|multicolor)/i,
      // Tallas
      /-(xs|s|m|l|xl|xxl|xxxl|\d+xl)/i,
      // Variantes comunes
      /-(variante|variant|tipo|type|modelo|model)/i,
      // Vistas/ángulos
      /-(frente|front|back|lado|side|detail|detalle)/i,
      // Números al final (como -1, -2, -01, -02)
      /-(\d{1,2})$/i,
    ];

    // Remover sufijos descriptivos
    for (const pattern of descriptiveSuffixes) {
      withoutExt = withoutExt.replace(pattern, '');
    }

    return withoutExt.trim();
  }
}
