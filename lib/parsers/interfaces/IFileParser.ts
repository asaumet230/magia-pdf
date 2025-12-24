// Interface siguiendo SOLID - Segregación de interfaces
export interface ParsedProduct {
  sku: string;
  name: string;
  price: number;
  currency?: string;
  description?: string;
  category?: string;
  [key: string]: any; // Campos adicionales flexibles
}

export interface ParsedData {
  products: ParsedProduct[];
  totalRows: number;
  detectedColumns: ColumnMapping;
  rawHeaders: string[];
}

export interface ColumnMapping {
  sku: string;        // Nombre de la columna en Excel que mapea a SKU
  name: string;       // Nombre de la columna en Excel que mapea a nombre
  price: string;      // Nombre de la columna en Excel que mapea a precio
  description?: string;
  category?: string;
}

export interface ValidationError {
  type: 'MISSING_COLUMN' | 'INVALID_DATA' | 'DUPLICATE_SKU' | 'EMPTY_SKU' | 'INVALID_PRICE';
  message: string;
  row?: number;
  column?: string;
}

export interface ValidationWarning {
  type: 'EMPTY_FIELD' | 'INVALID_FORMAT' | 'MISSING_DESCRIPTION';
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
