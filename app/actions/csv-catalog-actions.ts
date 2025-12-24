'use server';

import { FileParserFactory } from '@/lib/parsers/FileParserFactory';
import { FuzzyMatcher } from '@/lib/matchers/FuzzyMatcher';
import { SKUNormalizer } from '@/lib/matchers/SKUNormalizer';
import { CSVCatalogOrchestrator } from '@/lib/services/csv-catalog-orchestrator';
import { ColumnMapping, ParsedData } from '@/lib/parsers/interfaces/IFileParser';
import { MatchingReport } from '@/lib/matchers/interfaces/ISKUMatcher';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth/jwt';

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

    // Retornar datos + preview
    return {
      success: true,
      data: {
        parsedData,
        preview: parsedData.products.slice(0, 5), // Primeros 5 productos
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
 */
export async function matchProductImages(data: {
  products: any[];
  imageSKUs: string[];
}): Promise<MatchImagesResponse> {
  try {
    const matcher = new FuzzyMatcher();

    // Convertir imageSKUs a formato esperado
    const images = data.imageSKUs.map((sku) => ({
      file: new File([], sku), // Dummy file, solo necesitamos el SKU
      sku,
    }));

    const matchingReport = await matcher.match(data.products, images);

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
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) {
      return {
        success: false,
        error: 'No autenticado',
      };
    }

    const payload = await verifyToken(token);
    if (!payload) {
      return {
        success: false,
        error: 'Sesión inválida',
      };
    }

    const userId = payload.userId as string;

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
