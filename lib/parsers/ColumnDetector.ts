import { ColumnMapping } from './interfaces/IFileParser';

/**
 * ColumnDetector - Single Responsibility: Auto-detectar columnas en Excel/CSV
 * Aplica heurísticas para mapear columnas comunes a nuestro schema
 */
export class ColumnDetector {
  // Patrones de búsqueda para cada campo (case insensitive)
  private patterns = {
    sku: [
      'sku', 'referencia', 'ref', 'codigo', 'code', 'id', 'item',
      'producto_id', 'product_id', 'cod', 'reference', 'part_number'
    ],
    name: [
      'nombre', 'name', 'producto', 'product', 'titulo', 'title',
      'descripcion', 'description', 'item_name', 'product_name',
      'nombre_producto', 'articulo'
    ],
    price: [
      'precio', 'price', 'valor', 'pvp', 'cost', 'costo', 'venta',
      'precio_venta', 'precio_unitario', 'price_unit', 'sale_price',
      'unit_price', 'importe'
    ],
    description: [
      'descripcion', 'description', 'desc', 'detalle', 'details',
      'observaciones', 'notes', 'comentarios', 'descripcion_larga'
    ],
    category: [
      'categoria', 'category', 'cat', 'grupo', 'linea', 'familia',
      'tipo', 'type', 'classification', 'clasificacion', 'departamento'
    ],
  };

  /**
   * Detecta automáticamente el mapeo de columnas
   * @param headers - Array de nombres de columnas del Excel/CSV
   * @returns ColumnMapping con las columnas detectadas
   */
  detect(headers: string[]): ColumnMapping {
    const mapping: ColumnMapping = {
      sku: '',
      name: '',
      price: '',
    };

    // Para cada header, intentar encontrar coincidencia
    headers.forEach((header) => {
      const normalized = this.normalizeHeader(header);

      // Buscar en cada patrón
      for (const [field, patterns] of Object.entries(this.patterns)) {
        // Si ya encontramos esta columna, skip
        if (mapping[field as keyof ColumnMapping]) continue;

        // Buscar coincidencia
        const match = patterns.some((pattern) => {
          return normalized.includes(pattern) || pattern.includes(normalized);
        });

        if (match) {
          mapping[field as keyof ColumnMapping] = header; // Guardar nombre original
          break; // Solo una coincidencia por header
        }
      }
    });

    return mapping;
  }

  /**
   * Normaliza un header para comparación
   */
  private normalizeHeader(header: string): string {
    return header
      .toLowerCase()
      .trim()
      .replace(/[_\s-]/g, '') // Remover guiones, espacios, underscores
      .normalize('NFD') // Normalizar caracteres unicode
      .replace(/[\u0300-\u036f]/g, ''); // Remover acentos
  }

  /**
   * Valida que el mapeo tenga los campos obligatorios
   */
  validateMapping(mapping: ColumnMapping): {
    isValid: boolean;
    missingFields: string[];
  } {
    const requiredFields = ['sku', 'name', 'price'];
    const missingFields = requiredFields.filter(
      (field) => !mapping[field as keyof ColumnMapping]
    );

    return {
      isValid: missingFields.length === 0,
      missingFields,
    };
  }
}
