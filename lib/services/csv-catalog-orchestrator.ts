import { IFileParser, ParsedProduct, ColumnMapping } from '@/lib/parsers/interfaces/IFileParser';
import { IImageStorage, UploadedImage } from '@/lib/storage/interfaces/IImageStorage';
import { ISKUMatcher, MatchingReport } from '@/lib/matchers/interfaces/ISKUMatcher';
import { FileParserFactory } from '@/lib/parsers/FileParserFactory';
import { StorageFactory } from '@/lib/storage/StorageFactory';
import { FuzzyMatcher } from '@/lib/matchers/FuzzyMatcher';
import { prisma } from '@/lib/database/prisma-client';

/**
 * CSVCatalogOrchestrator - Orquestador principal del flujo CSV + Imágenes
 * Aplica SRP: Coordina el flujo completo pero delega responsabilidades específicas
 * Aplica DIP: Depende de abstracciones (IFileParser, IImageStorage, ISKUMatcher)
 */

export interface CSVCatalogInput {
  file: File;
  images: Array<{ file: File; sku: string }>;
  columnMapping: ColumnMapping;
  catalogName: string;
  userId: string;
}

export interface CSVCatalogResult {
  catalogId: string;
  totalProducts: number;
  totalImagesUploaded: number;
  matchingReport: MatchingReport;
  timeElapsed: number;
}

export class CSVCatalogOrchestrator {
  private fileParser: IFileParser;
  private imageStorage: IImageStorage;
  private skuMatcher: ISKUMatcher;

  constructor(
    fileParser?: IFileParser,
    imageStorage?: IImageStorage,
    skuMatcher?: ISKUMatcher
  ) {
    // Dependency Injection con defaults
    this.fileParser = fileParser || FileParserFactory.create('file.xlsx');
    this.imageStorage = imageStorage || StorageFactory.create();
    this.skuMatcher = skuMatcher || new FuzzyMatcher();
  }

  /**
   * Flujo completo: Parse → Match → Upload → Save
   */
  async createCatalog(input: CSVCatalogInput): Promise<CSVCatalogResult> {
    const startTime = Date.now();

    try {
      // 1. Parse del archivo Excel/CSV con el mapping del usuario
      const parsedData = await this.fileParser.parse(input.file);

      // 2. Re-parsear productos con el mapping actualizado del usuario
      const products = await this.reparseProductsWithMapping(parsedData, input.columnMapping);

      // DEBUG: Ver productos parseados
      console.log('📦 Productos parseados:', products.length);
      console.log('SKUs:', products.map(p => p.sku).slice(0, 5));

      // 3. Matching de SKUs con imágenes
      console.log('🖼️  Imágenes recibidas:', input.images.length);
      console.log('SKUs de imágenes:', input.images.map(i => i.sku).slice(0, 5));

      const matchingReport = await this.skuMatcher.match(products, input.images);

      // 4. Upload de imágenes matched a Cloudinary
      const matchedImages = input.images.filter((img) =>
        matchingReport.matched.some((m) => m.imageSKU === img.sku)
      );

      const uploadedImages = await this.imageStorage.uploadBatch(
        matchedImages,
        input.userId,
        'temp', // catalogId temporal, lo actualizamos después
        (progress) => {
          // TODO: Reportar progreso vía WebSocket o polling
          console.log(`Upload progress: ${progress.percentage}%`);
        }
      );

      // 5. Crear catálogo en base de datos
      const catalog = await prisma.catalog.create({
        data: {
          userId: input.userId,
          catalogName: input.catalogName,
          platform: 'csv',
          url: 'local-upload',
          totalFound: products.length,
          status: 'success',
          lastSyncAt: new Date(),
          totalImages: uploadedImages.length,
          totalValue: products.reduce((sum, p) => sum + (p.price || 0), 0),
        },
      });

      // 6. Crear mapa de imágenes por SKU del producto (no de la imagen)
      const imageMap = new Map<string, string>();
      uploadedImages.forEach((img) => {
        // Buscar el producto correspondiente en el matchingReport
        const matchInfo = matchingReport.matched.find(m => m.imageSKU === img.sku);
        if (matchInfo) {
          // Usar el SKU del producto, no el de la imagen
          imageMap.set(matchInfo.productSKU, img.secureUrl);
        }
      });

      // 7. Crear productos en batch
      await prisma.product.createMany({
        data: products.map((product) => ({
          catalogId: catalog.id,
          externalId: product.sku,
          sku: product.sku,
          title: product.name,
          price: product.price.toString(),
          currency: product.currency || 'USD',
          image: imageMap.get(product.sku) || null,
          description: product.description || null,
          platform: 'csv',
          productUrl: '#',

          // NUEVO: Atributos personalizados dinámicos (JSON field)
          attributes: product.attributes ? product.attributes : undefined,

          // NUEVO: Campos opcionales estándar
          stock: product.stock || null,
          stockStatus: product.stock ? (product.stock > 0 ? 'in_stock' : 'out_of_stock') : null,
          categories: product.category
            ? [{ name: product.category, slug: product.category.toLowerCase().replace(/\s+/g, '-') }]
            : undefined,

          rawData: product as any,
        })),
      });

      // 8. Encolar generación de PDF (reutilizar flujo existente)
      await prisma.catalogJob.create({
        data: {
          userId: input.userId,
          catalogId: catalog.id,
          status: 'PENDING',
          jobType: 'PDF',
          platform: 'csv',
          requestedCatalogName: input.catalogName,
        },
      });

      const timeElapsed = Date.now() - startTime;

      return {
        catalogId: catalog.id,
        totalProducts: products.length,
        totalImagesUploaded: uploadedImages.length,
        matchingReport,
        timeElapsed,
      };
    } catch (error) {
      throw new Error(
        `Error al crear catálogo: ${error instanceof Error ? error.message : 'Error desconocido'}`
      );
    }
  }

  /**
   * Re-parsea productos con el mapping actualizado del usuario
   */
  private async reparseProductsWithMapping(
    parsedData: any,
    userMapping: ColumnMapping
  ): Promise<ParsedProduct[]> {
    // IMPORTANTE: Usar las filas RAW del Excel, no los productos ya transformados
    const rawRows = parsedData.rawRows;

    if (!rawRows || rawRows.length === 0) {
      throw new Error('No hay datos raw disponibles para re-parsear');
    }

    console.log('🔄 Re-parseando con mapping del usuario:');
    console.log('  - SKU column:', userMapping.sku);
    console.log('  - Name column:', userMapping.name);
    console.log('  - Price column:', userMapping.price);

    // Transformar con el nuevo mapping del usuario
    return rawRows.map((row: any, index: number) => {
      const sku = (row[userMapping.sku] || '').toString().trim();
      const name = (row[userMapping.name] || '').toString().trim();
      const priceValue = row[userMapping.price];

      // DEBUG: Log primeras 3 filas
      if (index < 3) {
        console.log(`  Row ${index + 1}: SKU="${sku}" Name="${name}" Price="${priceValue}"`);
      }

      const product: ParsedProduct = {
        sku,
        name,
        price: typeof priceValue === 'number'
          ? priceValue
          : this.parsePrice(priceValue?.toString() || '0'),
        currency: 'USD',
        description: userMapping.description ? (row[userMapping.description] || '').toString().trim() : '',
        category: userMapping.category ? (row[userMapping.category] || '').toString().trim() : '',
      };

      // Agregar stock si existe
      if (userMapping.stock) {
        const stockValue = row[userMapping.stock];
        product.stock = stockValue ? parseInt(stockValue.toString(), 10) : undefined;
      }

      // Agregar imageUrl si existe
      if (userMapping.imageUrl) {
        product.imageUrl = row[userMapping.imageUrl]?.toString().trim();
      }

      // Agregar atributos personalizados habilitados
      if (userMapping.customAttributes) {
        const attributes: Array<{ name: string; options: string[]; type?: string; unit?: string }> = [];

        userMapping.customAttributes
          .filter(attr => attr.enabled)
          .forEach(attr => {
            const value = row[attr.columnName];
            if (value !== undefined && value !== null && value !== '') {
              const displayValue = attr.unit
                ? `${value} ${attr.unit}`
                : value.toString();

              attributes.push({
                name: attr.displayName,
                options: [displayValue],
                type: attr.type,
                unit: attr.unit
              });
            }
          });

        if (attributes.length > 0) {
          product.attributes = attributes;
        }
      }

      return product;
    });
  }

  /**
   * Parse price helper
   */
  private parsePrice(priceStr: string): number {
    if (typeof priceStr === 'number') return priceStr;

    let cleaned = priceStr
      .toString()
      .replace(/[$€£¥\s]/g, '')
      .trim();

    if (cleaned.includes(',') && cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      cleaned = cleaned.replace(/,/g, '');
    }

    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }

  /**
   * Aplica el column mapping elegido por el usuario
   * (si el usuario modificó el auto-detect)
   */
  private applyColumnMapping(
    products: ParsedProduct[],
    mapping: ColumnMapping
  ): ParsedProduct[] {
    // Por ahora retornamos los productos tal cual
    // El mapping ya se aplicó en el parser
    // Esta función puede usarse para transformaciones adicionales
    return products;
  }
}
