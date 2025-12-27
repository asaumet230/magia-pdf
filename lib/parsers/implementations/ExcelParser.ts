import * as XLSX from 'xlsx';
import {
  IFileParser,
  ParsedData,
  ParsedProduct,
  ValidationResult,
  ValidationError,
  ValidationWarning,
  ColumnMapping,
} from '../interfaces/IFileParser';
import { ColumnDetector } from '../ColumnDetector';

/**
 * ExcelParser - Implementación de IFileParser para archivos Excel y CSV
 * Soporta: .xlsx, .xls, .csv
 * Aplica SRP: Solo parsea archivos Excel/CSV
 */
export class ExcelParser implements IFileParser {
  private columnDetector: ColumnDetector;

  constructor() {
    this.columnDetector = new ColumnDetector();
  }

  /**
   * Parsea un archivo Excel/CSV y retorna datos estructurados
   */
  async parse(file: File): Promise<ParsedData> {
    try {
      // Leer archivo como ArrayBuffer
      const buffer = await file.arrayBuffer();

      // Parsear con XLSX
      const workbook = XLSX.read(buffer, {
        type: 'array',
        cellDates: true,
        cellNF: false,
        cellText: false,
      });

      // Obtener primera hoja
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      // Convertir a JSON
      const rawData = XLSX.utils.sheet_to_json(worksheet, {
        raw: false, // Convertir todo a strings
        defval: '', // Valores vacíos como string vacío
      });

      if (rawData.length === 0) {
        throw new Error('El archivo está vacío o no tiene datos');
      }

      // Obtener headers
      const rawHeaders = Object.keys(rawData[0] as object);

      // Auto-detectar columnas
      const detectedColumns = this.columnDetector.detect(rawHeaders);

      // Transformar filas a ParsedProduct
      const products = this.transformRows(rawData, detectedColumns);

      // Identificar columnas no mapeadas (para sugerir como atributos)
      const mappedColumns = [
        detectedColumns.sku,
        detectedColumns.name,
        detectedColumns.price,
        detectedColumns.description,
        detectedColumns.category,
        detectedColumns.stock,
        detectedColumns.imageUrl
      ].filter(Boolean);

      const unmappedColumns = rawHeaders.filter(h => !mappedColumns.includes(h));

      return {
        products,
        totalRows: rawData.length,
        detectedColumns,
        rawHeaders,
        unmappedColumns,
        rawRows: rawData  // IMPORTANTE: Retornar datos raw para re-parseo
      };
    } catch (error) {
      throw new Error(
        `Error al parsear archivo: ${error instanceof Error ? error.message : 'Error desconocido'}`
      );
    }
  }

  /**
   * Valida la estructura de los datos parseados
   */
  validateStructure(data: ParsedData): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // 1. Validar que existan columnas obligatorias
    const mappingValidation = this.columnDetector.validateMapping(data.detectedColumns);
    if (!mappingValidation.isValid) {
      mappingValidation.missingFields.forEach((field) => {
        errors.push({
          type: 'MISSING_COLUMN',
          message: `No se detectó la columna obligatoria: ${field}`,
        });
      });
    }

    // Si faltan columnas obligatorias, no continuar con más validaciones
    if (errors.length > 0) {
      return {
        isValid: false,
        errors,
        warnings,
      };
    }

    // 2. Validar SKUs (vacíos son error, duplicados son warning)
    // NOTA: SKUs duplicados son normales en catálogos con variantes (tallas, colores)
    const skuSet = new Set<string>();
    const duplicateSKUs = new Set<string>();

    data.products.forEach((product, index) => {
      if (!product.sku || product.sku.trim() === '') {
        errors.push({
          type: 'EMPTY_SKU',
          message: `Producto en fila ${index + 2} tiene SKU vacío`,
          row: index + 2,
          column: data.detectedColumns.sku,
        });
      } else if (skuSet.has(product.sku)) {
        duplicateSKUs.add(product.sku);
      } else {
        skuSet.add(product.sku);
      }
    });

    // Agregar warning si hay SKUs duplicados (probablemente variantes)
    if (duplicateSKUs.size > 0) {
      warnings.push({
        type: 'DUPLICATE_SKU',
        message: `Se encontraron ${duplicateSKUs.size} SKUs con variantes (tallas, colores, etc.): ${Array.from(duplicateSKUs).join(', ')}`,
      });
    }

    // 3. Validar precios válidos
    data.products.forEach((product, index) => {
      if (isNaN(product.price) || product.price <= 0) {
        errors.push({
          type: 'INVALID_PRICE',
          message: `Precio inválido en producto ${product.sku || 'sin SKU'}`,
          row: index + 2,
          column: data.detectedColumns.price,
        });
      }
    });

    // 4. Warnings para campos opcionales vacíos
    data.products.forEach((product, index) => {
      if (!product.description || product.description.trim() === '') {
        warnings.push({
          type: 'EMPTY_FIELD',
          message: `Producto ${product.sku} no tiene descripción`,
          row: index + 2,
          column: data.detectedColumns.description,
        });
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Transforma las filas raw del Excel a ParsedProduct[]
   */
  private transformRows(
    rawData: any[],
    mapping: ColumnMapping
  ): ParsedProduct[] {
    return rawData.map((row) => {
      // Extraer precio y parsearlo
      const priceStr = row[mapping.price] || '0';
      const price = this.parsePrice(priceStr);

      // Extraer atributos personalizados (si están habilitados)
      const attributes: Array<{ name: string; options: string[]; type?: string; unit?: string }> = [];

      if (mapping.customAttributes) {
        mapping.customAttributes
          .filter(attr => attr.enabled)
          .forEach(attr => {
            const value = row[attr.columnName];
            if (value !== undefined && value !== null && value !== '') {
              const displayValue = attr.unit
                ? `${value} ${attr.unit}`
                : value.toString();

              attributes.push({
                name: attr.displayName,
                options: [displayValue],  // Array para compatibilidad con WooCommerce
                type: attr.type,
                unit: attr.unit
              });
            }
          });
      }

      const product: ParsedProduct = {
        sku: (row[mapping.sku] || '').toString().trim(),
        name: (row[mapping.name] || '').toString().trim(),
        price,
        currency: 'USD', // Default, puede ser configurable
        description: mapping.description ? (row[mapping.description] || '').toString().trim() : '',
        category: mapping.category ? (row[mapping.category] || '').toString().trim() : '',
      };

      // Agregar atributos si existen
      if (attributes.length > 0) {
        product.attributes = attributes;
      }

      // Agregar campos opcionales estándar
      if (mapping.stock) {
        const stockValue = row[mapping.stock];
        product.stock = stockValue ? parseInt(stockValue.toString(), 10) : undefined;
      }

      if (mapping.imageUrl) {
        product.imageUrl = row[mapping.imageUrl]?.toString().trim();
      }

      return product;
    });
  }

  /**
   * Parsea string de precio a número
   * Maneja formatos: $1,234.56, 1.234,56, 1234.56
   */
  private parsePrice(priceStr: string): number {
    if (typeof priceStr === 'number') return priceStr;

    // Remover símbolos de moneda y espacios
    let cleaned = priceStr
      .toString()
      .replace(/[$€£¥\s]/g, '')
      .trim();

    // Si tiene coma como decimal (formato europeo: 1.234,56)
    if (cleaned.includes(',') && cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      // Formato US: 1,234.56
      cleaned = cleaned.replace(/,/g, '');
    }

    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }
}
