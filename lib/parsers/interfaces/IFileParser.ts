// Interface siguiendo SOLID - Segregación de interfaces
export interface ParsedProduct {
  sku: string;
  name: string;
  price: number;
  currency?: string;
  description?: string;
  category?: string;
  stock?: number;
  imageUrl?: string;
  attributes?: Array<{
    name: string;
    options: string[];
    type?: string;
    unit?: string;
  }>;
  [key: string]: any; // Campos adicionales flexibles
}

export interface ParsedData {
  products: ParsedProduct[];
  totalRows: number;
  detectedColumns: ColumnMapping;
  rawHeaders: string[];
  unmappedColumns?: string[];  // NUEVO: Columnas no mapeadas (candidatas a atributos)
  rawRows?: any[];  // NUEVO: Filas raw del Excel (para re-parseo con mapping del usuario)
}

export interface CustomAttributeMapping {
  columnName: string;     // Nombre de la columna en el CSV
  displayName: string;    // Nombre para mostrar al usuario
  enabled: boolean;       // Si se incluye en el producto
  type?: 'text' | 'number' | 'boolean' | 'date';
  unit?: string;          // Unidad de medida (kg, cm, litros, etc)
}

export interface ColumnMapping {
  sku: string;        // Nombre de la columna en Excel que mapea a SKU
  name: string;       // Nombre de la columna en Excel que mapea a nombre
  price: string;      // Nombre de la columna en Excel que mapea a precio
  description?: string;
  category?: string;
  stock?: string;
  imageUrl?: string;

  // NUEVO: Atributos personalizados dinámicos
  customAttributes?: CustomAttributeMapping[];
}

export interface ValidationError {
  type: 'MISSING_COLUMN' | 'INVALID_DATA' | 'EMPTY_SKU' | 'INVALID_PRICE';
  message: string;
  row?: number;
  column?: string;
}

export interface ValidationWarning {
  type: 'EMPTY_FIELD' | 'INVALID_FORMAT' | 'MISSING_DESCRIPTION' | 'DUPLICATE_SKU';
  message: string;
  row?: number;
  column?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

// Interface principal - Single Responsibility Principle
export interface IFileParser {
  parse(file: File): Promise<ParsedData>;
  validateStructure(data: ParsedData): ValidationResult;
}
