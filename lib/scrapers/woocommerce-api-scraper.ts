import axios from 'axios';
import { IScraper } from '@/interfaces/scraper';
import { Product, ScrapeResult } from '@/interfaces/product';
import { WooCommerceCredentials, WooCommerceApiProduct } from '@/interfaces/woocommerce';

// Single Responsibility: Solo scrapea tiendas WooCommerce mediante API REST
export class WooCommerceApiScraper implements IScraper {
  private static readonly MAX_PAGES = 10;
  private static readonly PER_PAGE = 100;

  constructor(private credentials?: WooCommerceCredentials) {}

  async canHandle(url: string): Promise<boolean> {
    if (!this.credentials) {
      return false;
    }

    try {
      const apiUrl = this.buildApiUrl(url, 1);
      const response = await this.fetchWithAuth(apiUrl);
      return Array.isArray(response.data);
    } catch {
      return false;
    }
  }

  async scrape(url: string): Promise<ScrapeResult> {
    if (!this.credentials) {
      return this.createErrorResult('Se requieren credenciales de WooCommerce (Consumer Key y Secret)');
    }

    try {
      const products = await this.fetchAllProducts(url);

      return {
        success: true,
        products,
        platform: 'woocommerce',
        totalFound: products.length,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  private async fetchAllProducts(baseUrl: string): Promise<Product[]> {
    const allProducts: Product[] = [];
    let page = 1;
    let hasMore = true;

    console.log(`[WooCommerce API] Starting scraping from: ${baseUrl}`);

    while (page <= WooCommerceApiScraper.MAX_PAGES && hasMore) {
      console.log(`[WooCommerce API] Fetching page ${page}...`);

      const apiUrl = this.buildApiUrl(baseUrl, page);
      const response = await this.fetchWithAuth(apiUrl);

      const products = await this.transformProducts(response.data, baseUrl);

      if (products.length === 0) {
        hasMore = false;
      } else {
        console.log(`[WooCommerce API] Page ${page} returned ${products.length} products`);
        allProducts.push(...products);

        // Verifica si hay más páginas mediante headers
        const totalPages = parseInt(response.headers['x-wp-totalpages'] || '0');
        if (totalPages > 0 && page >= totalPages) {
          hasMore = false;
        }
      }

      page++;
    }

    console.log(`[WooCommerce API] Total products fetched: ${allProducts.length}`);
    return allProducts;
  }

  private async fetchWithAuth(url: string) {
    if (!this.credentials) {
      throw new Error('Missing WooCommerce credentials');
    }

    return axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ProductScraper/1.0)',
      },
      auth: {
        username: this.credentials.consumerKey,
        password: this.credentials.consumerSecret,
      },
    });
  }

  private buildApiUrl(baseUrl: string, page: number): string {
    const url = new URL(baseUrl);
    const apiBase = `${url.protocol}//${url.host}/wp-json/wc/v3/products`;

    const params = new URLSearchParams({
      per_page: String(WooCommerceApiScraper.PER_PAGE),
      page: String(page),
      status: 'publish',
    });

    return `${apiBase}?${params.toString()}`;
  }

  private async transformProducts(apiProducts: WooCommerceApiProduct[], baseUrl: string): Promise<Product[]> {
    if (!Array.isArray(apiProducts)) {
      return [];
    }

    // Transformar productos en paralelo
    const productPromises = apiProducts.map((apiProduct) => this.transformProduct(apiProduct));
    return Promise.all(productPromises);
  }

  private async transformProduct(apiProduct: WooCommerceApiProduct): Promise<Product> {
    const price = apiProduct.sale_price || apiProduct.price || apiProduct.regular_price || '0';
    const firstImage = apiProduct.images?.[0];

    // Cargar variaciones si existen
    let variations = null;
    if (apiProduct.variations && apiProduct.variations.length > 0 && this.credentials) {
      variations = await this.fetchVariations(apiProduct.permalink, apiProduct.variations);
    }

    return {
      id: String(apiProduct.id),
      title: apiProduct.name || 'Sin título',
      price,
      currency: 'USD',
      image: firstImage?.src || '/placeholder.png',
      url: apiProduct.permalink,
      description: this.cleanHtml(apiProduct.description),

      // Campos extendidos
      images: apiProduct.images?.map(img => ({
        id: img.id,
        src: img.src,
        alt: img.alt || img.name,
      })),
      shortDescription: this.cleanHtml(apiProduct.short_description),
      sku: apiProduct.sku,
      stock: apiProduct.stock_quantity,
      stockStatus: apiProduct.stock_status,
      categories: apiProduct.categories?.map(cat => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
      })),
      tags: apiProduct.tags?.map(tag => ({
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
      })),
      attributes: apiProduct.attributes?.map(attr => ({
        id: attr.id,
        name: attr.name,
        options: attr.options,
        variation: attr.variation,
      })),
      variations,
      regularPrice: apiProduct.regular_price,
      salePrice: apiProduct.sale_price,
      onSale: apiProduct.on_sale,
      rawData: apiProduct, // Guardar datos completos para debugging
    };
  }

  private async fetchVariations(baseUrl: string, variationIds: number[]): Promise<any[]> {
    if (!this.credentials || variationIds.length === 0) {
      return [];
    }

    try {
      const url = new URL(baseUrl);
      const productId = this.extractProductIdFromUrl(baseUrl);

      if (!productId) return [];

      const variationsUrl = `${url.protocol}//${url.host}/wp-json/wc/v3/products/${productId}/variations`;

      const response = await this.fetchWithAuth(variationsUrl);

      return response.data.map((variation: any) => ({
        id: variation.id,
        sku: variation.sku,
        price: variation.price,
        regularPrice: variation.regular_price,
        salePrice: variation.sale_price,
        onSale: variation.on_sale,
        stock: variation.stock_quantity,
        stockStatus: variation.stock_status,
        image: variation.image ? {
          id: variation.image.id,
          src: variation.image.src,
          alt: variation.image.alt,
        } : null,
        attributes: variation.attributes?.map((attr: any) => ({
          id: attr.id,
          name: attr.name,
          option: attr.option,
        })),
      }));
    } catch (error) {
      console.error('[WooCommerce API] Error fetching variations:', error);
      return [];
    }
  }

  private extractProductIdFromUrl(url: string): string | null {
    // Intentar extraer el ID del producto de la URL
    const match = url.match(/product\/([^\/]+)/);
    if (!match) return null;

    // En algunos casos puede venir el slug, necesitaríamos hacer otra petición
    // Por ahora retornamos null si no es un número
    return match[1];
  }

  private cleanHtml(html: string | undefined): string {
    if (!html) return '';
    return html
      .replace(/<[^>]*>/g, '')
      .substring(0, 150)
      .trim();
  }

  private createErrorResult(message: string): ScrapeResult {
    return {
      success: false,
      products: [],
      error: message,
      platform: 'woocommerce',
      totalFound: 0,
    };
  }

  private handleError(error: any): ScrapeResult {
    let errorMessage = 'Error desconocido al usar la API de WooCommerce';

    if (error.response?.status === 401) {
      errorMessage = 'Credenciales de WooCommerce inválidas (Consumer Key/Secret incorrectos)';
    } else if (error.response?.status === 404) {
      errorMessage = 'La API de WooCommerce no está disponible en esta tienda';
    } else if (error.message) {
      errorMessage = `Error de API: ${error.message}`;
    }

    console.error('[WooCommerce API] Error:', errorMessage);

    return this.createErrorResult(errorMessage);
  }
}
