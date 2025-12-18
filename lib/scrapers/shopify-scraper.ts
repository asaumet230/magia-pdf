import axios from 'axios';
import { IScraper } from '@/interfaces/scraper';
import { Product, ScrapeResult } from '@/interfaces/product';

// Single Responsibility: Solo scrapea tiendas Shopify
export class ShopifyScraper implements IScraper {
  private static readonly PRODUCTS_JSON_PATH = '/products.json';
  private static readonly MAX_PAGES = 10;

  async canHandle(url: string): Promise<boolean> {
    try {
      const productsUrl = this.buildProductsUrl(url);
      const response = await axios.get(productsUrl, { timeout: 5000 });
      return response.data?.products !== undefined;
    } catch {
      return false;
    }
  }

  async scrape(url: string): Promise<ScrapeResult> {
    try {
      const products = await this.fetchAllProducts(url);

      return {
        success: true,
        products,
        platform: 'shopify',
        totalFound: products.length,
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  private async fetchAllProducts(baseUrl: string): Promise<Product[]> {
    const allProducts: Product[] = [];
    let page = 1;

    while (page <= ShopifyScraper.MAX_PAGES) {
      const products = await this.fetchProductsPage(baseUrl, page);

      if (products.length === 0) {
        break;
      }

      allProducts.push(...products);
      page++;
    }

    return allProducts;
  }

  private async fetchProductsPage(baseUrl: string, page: number): Promise<Product[]> {
    const url = `${this.buildProductsUrl(baseUrl)}?page=${page}&limit=250`;

    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ProductScraper/1.0)',
      },
    });

    const { products } = response.data;

    if (!Array.isArray(products)) {
      return [];
    }

    return products.map((product: any) => this.transformProduct(product, baseUrl));
  }

  private transformProduct(shopifyProduct: any, baseUrl: string): Product {
    const firstVariant = shopifyProduct.variants?.[0];
    const firstImage = shopifyProduct.images?.[0];

    return {
      id: String(shopifyProduct.id),
      title: shopifyProduct.title || 'Sin título',
      price: firstVariant?.price || '0',
      currency: firstVariant?.currency || 'USD',
      image: firstImage?.src || '/placeholder.png',
      url: `${this.normalizeBaseUrl(baseUrl)}/products/${shopifyProduct.handle}`,
      description: this.cleanDescription(shopifyProduct.body_html),
    };
  }

  private cleanDescription(html: string | undefined): string {
    if (!html) return '';
    return html
      .replace(/<[^>]*>/g, '')
      .substring(0, 150)
      .trim();
  }

  private buildProductsUrl(url: string): string {
    const baseUrl = this.normalizeBaseUrl(url);
    return `${baseUrl}${ShopifyScraper.PRODUCTS_JSON_PATH}`;
  }

  private normalizeBaseUrl(url: string): string {
    return url.replace(/\/$/, '');
  }

  private handleError(error: any): ScrapeResult {
    const errorMessage = error.response?.data?.message || error.message || 'Error desconocido';

    return {
      success: false,
      products: [],
      error: `Error al scrapear Shopify: ${errorMessage}`,
      platform: 'shopify',
      totalFound: 0,
    };
  }
}
