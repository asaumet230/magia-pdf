import { ColumnMapping, CustomAttributeMapping } from './interfaces/IFileParser';

/**
 * ColumnDetector - Single Responsibility: Auto-detectar columnas en Excel/CSV
 * Aplica heurísticas para mapear columnas comunes a nuestro schema
 */
export class ColumnDetector {
  // Patrones de búsqueda para cada campo (case insensitive)
  // IMPORTANTE: El orden importa - patrones más específicos primero
  private patterns = {
    sku: [
      'referencia', 'reference', 'ref', 'sku', 'part_number',
      'codigo', 'code', 'cod', 'id', 'item', 'producto_id', 'product_id'
    ],
    name: [
      'nombre', 'name', 'producto', 'product', 'titulo', 'title',
      'item_name', 'product_name', 'nombre_producto', 'articulo'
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
    stock: [
      'stock', 'inventario', 'inventory', 'cantidad', 'quantity',
      'disponible', 'available', 'existencia', 'qty'
    ],
    imageUrl: [
      'imagen', 'image', 'foto', 'photo', 'url_imagen', 'image_url',
      'img', 'picture', 'imagen_url'
    ]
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

    const mappedHeaders = new Set<string>();

    // Mapa temporal para almacenar candidatos por campo con su score de prioridad
    const candidates: Map<keyof typeof this.patterns, Array<{ header: string; priority: number }>> = new Map();

    // Para cada header, encontrar todos los posibles matches
    headers.forEach((header) => {
      const normalized = this.normalizeHeader(header);

      // Buscar en cada patrón
      for (const [field, patterns] of Object.entries(this.patterns)) {
        const fieldKey = field as keyof typeof this.patterns;

        // Buscar coincidencia y calcular prioridad
        patterns.forEach((pattern, index) => {
          const isMatch = normalized.includes(pattern) || pattern.includes(normalized);

          if (isMatch) {
            if (!candidates.has(fieldKey)) {
              candidates.set(fieldKey, []);
            }

            // Prioridad: índice más bajo = mayor prioridad (por orden en el array)
            // Match exacto recibe bonus de prioridad
            const isExactMatch = normalized === pattern;
            const priority = isExactMatch ? index - 100 : index; // Exact match tiene prioridad máxima

            candidates.get(fieldKey)!.push({ header, priority });
          }
        });
      }
    });

    // Asignar el mejor candidato para cada campo
    for (const [field, fieldCandidates] of candidates.entries()) {
      if (fieldCandidates.length > 0) {
        // Ordenar por prioridad (menor = mejor)
        fieldCandidates.sort((a, b) => a.priority - b.priority);
        const bestCandidate = fieldCandidates[0].header;

        // Type assertion segura: solo asignamos strings a campos de string
        (mapping as any)[field] = bestCandidate;
        mappedHeaders.add(bestCandidate);
      }
    }

    // NUEVO: Identificar columnas no mapeadas como candidatas a atributos personalizados
    const unmappedHeaders = headers.filter(h => !mappedHeaders.has(h));

    if (unmappedHeaders.length > 0) {
      mapping.customAttributes = unmappedHeaders.map(columnName =>
        this.createCustomAttributeSuggestion(columnName)
      );
    }

    return mapping;
  }

  /**
   * Crea una sugerencia de atributo personalizado desde un nombre de columna
   * @param columnName - Nombre de la columna en el CSV
   * @returns CustomAttributeMapping con valores sugeridos
   */
  private createCustomAttributeSuggestion(columnName: string): CustomAttributeMapping {
    // Limpiar nombre de columna para display name
    const displayName = columnName
      .replace(/[_-]/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');

    // Inferir tipo de dato basado en el nombre
    const type = this.inferDataType(columnName);

    // Inferir unidad basada en el nombre
    const unit = this.inferUnit(columnName);

    return {
      columnName,
      displayName,
      enabled: true,  // Por defecto habilitado
      type,
      unit
    };
  }

  /**
   * Infiere el tipo de dato basándose en el nombre de columna
   */
  private inferDataType(columnName: string): 'text' | 'number' | 'boolean' | 'date' {
    const normalized = this.normalizeHeader(columnName);

    // Patrones numéricos
    const numberPatterns = [
      'peso', 'weight', 'altura', 'height', 'ancho', 'width', 'largo', 'length',
      'volumen', 'volume', 'cantidad', 'quantity', 'stock', 'precio', 'price',
      'costo', 'cost', 'valor', 'value', 'capacidad', 'capacity', 'potencia',
      'power', 'voltaje', 'voltage', 'amperaje', 'amperage', 'temperatura',
      'temperature', 'medida', 'measure', 'dimension', 'tamano', 'size',
      'diametro', 'diameter', 'radio', 'radius', 'area', 'volumen'
    ];

    // Patrones booleanos
    const booleanPatterns = [
      'activo', 'active', 'disponible', 'available', 'visible', 'publicado',
      'published', 'habilitado', 'enabled', 'destacado', 'featured'
    ];

    // Patrones de fecha
    const datePatterns = [
      'fecha', 'date', 'vencimiento', 'expiry', 'expiration', 'caducidad',
      'fabricacion', 'manufacture', 'creacion', 'creation', 'actualizacion',
      'update', 'modificacion', 'modification'
    ];

    if (numberPatterns.some(pattern => normalized.includes(pattern))) {
      return 'number';
    }

    if (booleanPatterns.some(pattern => normalized.includes(pattern))) {
      return 'boolean';
    }

    if (datePatterns.some(pattern => normalized.includes(pattern))) {
      return 'date';
    }

    return 'text';
  }

  /**
   * Infiere la unidad de medida basándose en el nombre de columna
   */
  private inferUnit(columnName: string): string | undefined {
    const normalized = this.normalizeHeader(columnName);

    const unitPatterns: Record<string, string> = {
      // Peso
      'kg': 'kg',
      'kilogramo': 'kg',
      'gramo': 'g',
      'libra': 'lb',
      'onza': 'oz',

      // Longitud/Dimensiones
      'metro': 'm',
      'centimetro': 'cm',
      'milimetro': 'mm',
      'pulgada': 'in',
      'pie': 'ft',

      // Volumen
      'litro': 'L',
      'mililitro': 'ml',
      'galon': 'gal',

      // Eléctricos
      'voltio': 'V',
      'voltaje': 'V',
      'amperio': 'A',
      'amperaje': 'A',
      'watt': 'W',
      'potencia': 'W',

      // Temperatura
      'celsius': '°C',
      'fahrenheit': '°F',
      'kelvin': 'K',

      // Tiempo
      'segundo': 's',
      'minuto': 'min',
      'hora': 'h',
      'dia': 'd',
      'mes': 'mes',
      'ano': 'año',
      'year': 'año',
    };

    for (const [pattern, unit] of Object.entries(unitPatterns)) {
      if (normalized.includes(pattern)) {
        return unit;
      }
    }

    return undefined;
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
