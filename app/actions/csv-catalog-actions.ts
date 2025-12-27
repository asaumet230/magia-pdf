'use server';

import { FileParserFactory } from '@/lib/parsers/FileParserFactory';
import { FuzzyMatcher } from '@/lib/matchers/FuzzyMatcher';
import { SKUNormalizer } from '@/lib/matchers/SKUNormalizer';
import { CSVCatalogOrchestrator } from '@/lib/services/csv-catalog-orchestrator';
import { ColumnMapping, ParsedData } from '@/lib/parsers/interfaces/IFileParser';
import { MatchingReport } from '@/lib/matchers/interfaces/ISKUMatcher';
import { getSession } from '@/lib/auth/session';

/**
 * Server Actions para el flujo CSV + Imágenes
 */

interface ParseFileResponse {
  success: boolean;
  data?: {
    parsedData: ParsedData;
    preview: any[];
  };
  error?: string;
}

interface MatchImagesResponse {
  success: boolean;
  data?: {
    matchingReport: MatchingReport;
  };
  error?: string;
}

interface CreateCatalogResponse {
  success: boolean;
  data?: {
    catalogId: string;
    totalProducts: number;
    totalImagesUploaded: number;
  };
  error?: string;
}

/**
 * Paso 1: Parsea el archivo Excel/CSV y retorna datos + auto-detección
 */
export async function parseCSVFile(formData: FormData): Promise<ParseFileResponse> {
  try {
    // Obtener archivo
    const file = formData.get('file') as File;

    if (!file) {
      return {
        success: false,
        error: 'No se recibió ningún archivo',
      };
    }

    // Crear parser según extensión
    const parser = FileParserFactory.create(file.name);

    // Parsear archivo
    const parsedData = await parser.parse(file);

    // Validar estructura
    const validation = parser.validateStructure(parsedData);

    if (!validation.isValid) {
      return {
        success: false,
        error: `Errores en el archivo: ${validation.errors.map((e) => e.message).join(', ')}`,
      };
    }

    // Retornar datos + preview (incluyendo unmappedColumns para atributos personalizados)
    // IMPORTANTE: NO incluir rawRows en el response al cliente (error de serialización)
    const { rawRows, ...parsedDataWithoutRaw } = parsedData;

    return {
      success: true,
      data: {
        parsedData: parsedDataWithoutRaw,
        preview: parsedData.products.slice(0, 5), // Primeros 5 productos para vista previa
      },
    };
  } catch (error) {
    console.error('Error parsing CSV file:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error al procesar archivo',
    };
  }
}

/**
 * Paso 2: Realiza matching entre productos e imágenes
 * IMPORTANTE: Re-parsea el archivo con el mapping del usuario para asegurar SKUs correctos
 */
export async function matchProductImages(data: {
  file: File;
  columnMapping: ColumnMapping;
  imageSKUs: string[];
}): Promise<MatchImagesResponse> {
  try {
    // Re-parsear el archivo con el mapping del usuario
    const parser = FileParserFactory.create(data.file.name);
    const parsedData = await parser.parse(data.file);

    // IMPORTANTE: Usar rawRows del Excel, NO los productos ya transformados
    if (!parsedData.rawRows || parsedData.rawRows.length === 0) {
      throw new Error('No hay datos raw disponibles para matching');
    }

    console.log(`📂 Parseando con mapping del usuario:`);
    console.log(`  - SKU column: "${data.columnMapping.sku}"`);
    console.log(`  - Name column: "${data.columnMapping.name}"`);
    console.log(`  - Price column: "${data.columnMapping.price}"`);

    // Re-crear productos con el mapping actualizado del usuario
    const products = parsedData.rawRows.map((row: any, index: number) => {
      const sku = (row[data.columnMapping.sku] || '').toString().trim();
      const name = (row[data.columnMapping.name] || '').toString().trim();
      const priceValue = row[data.columnMapping.price];
      const price = typeof priceValue === 'number'
        ? priceValue
        : parseFloat((priceValue || '0').toString().replace(/[^0-9.-]/g, ''));

      const product: any = { sku, name, price };

      // DEBUG: Log primeras 3 filas
      if (index < 3) {
        console.log(`  📦 Row ${index + 1}: SKU="${sku}" Name="${name}" Price=${price}`);
      }

      return product;
    });

    const matcher = new FuzzyMatcher();

    // Convertir imageSKUs a formato esperado
    const images = data.imageSKUs.map((sku) => ({
      file: new File([], sku), // Dummy file, solo necesitamos el SKU
      sku,
    }));

    console.log(`🖼️  Imágenes para matching: ${images.length}`, images.map(i => i.sku));

    const matchingReport = await matcher.match(products, images);

    return {
      success: true,
      data: {
        matchingReport,
      },
    };
  } catch (error) {
    console.error('Error matching images:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error al hacer matching',
    };
  }
}

/**
 * Paso 3: Crea el catálogo completo (debe ejecutarse desde un componente client con FormData)
 * IMPORTANTE: Esta función debe ser llamada con 'use client' desde el componente
 */
export async function createCSVCatalog(formData: FormData): Promise<CreateCatalogResponse> {
  try {
    // Verificar autenticación
    const session = await getSession();
    if (!session) {
      return {
        success: false,
        error: 'No autenticado',
      };
    }

    const userId = session.userId;

    // Extraer datos del FormData
    const file = formData.get('file') as File;
    const catalogName = formData.get('catalogName') as string;
    const columnMappingStr = formData.get('columnMapping') as string;
    const columnMapping: ColumnMapping = JSON.parse(columnMappingStr);

    // Extraer imágenes (pueden venir como múltiples entries)
    const imageFiles: Array<{ file: File; sku: string }> = [];
    const imageCount = parseInt(formData.get('imageCount') as string) || 0;

    for (let i = 0; i < imageCount; i++) {
      const imageFile = formData.get(`image_${i}`) as File;
      const imageSKU = formData.get(`imageSKU_${i}`) as string;

      if (imageFile && imageSKU) {
        imageFiles.push({
          file: imageFile,
          sku: imageSKU,
        });
      }
    }

    // Ejecutar orchestrator
    const orchestrator = new CSVCatalogOrchestrator();
    const result = await orchestrator.createCatalog({
      file,
      images: imageFiles,
      columnMapping,
      catalogName,
      userId,
    });

    return {
      success: true,
      data: {
        catalogId: result.catalogId,
        totalProducts: result.totalProducts,
        totalImagesUploaded: result.totalImagesUploaded,
      },
    };
  } catch (error) {
    console.error('Error creating CSV catalog:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Error al crear catálogo',
    };
  }
}

/**
 * Utilidad: Extrae SKU del nombre de archivo
 */
export async function extractSKUFromFilename(filename: string): Promise<string> {
  'use server';
  return SKUNormalizer.extractFromFilename(filename);
}
