import { ProductRepository, CreateProductData } from '../repositories/product-repository';
import { ScrapeResult, Product } from '@/interfaces/product';

// Single Responsibility: Solo maneja la persistencia de productos scrapeados
// Dependency Injection: Recibe el repository como dependencia

export class ProductPersistenceService {
  constructor(private repository: ProductRepository) { }

  // Guardar resultado completo de scraping en la base de datos
  async saveScrapeResult(
    url: string,
    result: ScrapeResult,
    userId: string,
    catalogNameOverride?: string
  ): Promise<string> {
    try {
      const catalogName = catalogNameOverride?.trim() || this.buildCatalogName(url, result.platform);
      const catalogSlug = this.buildCatalogSlug(catalogName);

      // 1. Crear catálogo de scraping con userId
      const catalog = await this.repository.createCatalog({
        url,
        platform: result.platform || 'unknown',
        totalFound: result.totalFound,
        status: result.success ? 'success' : 'error',
        errorMessage: result.error,
        catalogName,
        catalogSlug,
      }, userId);

      // 2. Si fue exitoso y hay productos, guardarlos
      if (result.success && result.products.length > 0) {
        const productsData = this.transformProducts(result.products);
        const savedCount = await this.repository.saveProducts(catalog.id, productsData);

        console.log(`[DB] Saved ${savedCount} products from catalog ${catalog.id}`);
      }

      return catalog.id;
    } catch (error) {
      console.error('[DB] Error saving scrape result:', error);
      throw new Error('Failed to save scrape result to database');
    }
  }

  // Transformar productos del formato de scraping al formato de base de datos
  private transformProducts(products: Product[]): CreateProductData[] {
    return products.map((product) => ({
      externalId: product.id,
      title: product.title,
      price: product.price,
      currency: product.currency || 'USD',

      // Imagen principal
      image: product.image,

      // Información extendida
      images: product.images || null,
      productUrl: product.url,
      description: product.description,
      shortDescription: product.shortDescription,

      // Información de producto
      sku: product.sku,
      stock: product.stock,
      stockStatus: product.stockStatus,

      // Categorización
      categories: product.categories || null,
      tags: product.tags || null,

      // Variaciones y atributos
      variations: product.variations || null,
      attributes: product.attributes || null,

      // Precios adicionales
      regularPrice: product.regularPrice,
      salePrice: product.salePrice,
      onSale: product.onSale || false,

      // Metadata
      platform: this.inferPlatform(product.url),
      rawData: product.rawData || null,
    }));
  }

  // Inferir plataforma desde la URL si no está especificada
  private inferPlatform(url: string): 'shopify' | 'woocommerce' | 'unknown' {
    if (url.includes('myshopify.com') || url.includes('shopify')) {
      return 'shopify';
    }
    // Asumimos WooCommerce si no es Shopify (podría mejorarse)
    return 'woocommerce';
  }

  private buildCatalogName(url: string, platform?: string): string {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const host = this.getHostName(url);
    const platformLabel = platform && platform !== 'unknown' ? platform : 'tienda';
    return `Catalogo ${platformLabel} ${host} ${dateStamp}`.trim();
  }

  private buildCatalogSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private getHostName(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return 'tienda';
    }
  }
}
