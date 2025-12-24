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
      // 1. Parse del archivo Excel/CSV
      const parsedData = await this.fileParser.parse(input.file);

      // 2. Aplicar column mapping del usuario (si lo modificó)
      const products = this.applyColumnMapping(parsedData.products, input.columnMapping);

      // 3. Matching de SKUs con imágenes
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

      // 6. Crear mapa de imágenes por SKU
      const imageMap = new Map<string, string>();
      uploadedImages.forEach((img) => {
        imageMap.set(img.sku, img.secureUrl);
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
          rawData: product,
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
