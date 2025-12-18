import axios from 'axios';
import * as cheerio from 'cheerio';
import type { Element } from 'domhandler';
import { IScraper } from '@/interfaces/scraper';
import { Product, ScrapeResult } from '@/interfaces/product';

// Single Responsibility: Solo scrapea tiendas WooCommerce mediante HTML
export class WooCommerceHtmlScraper implements IScraper {
  private static readonly MAX_PAGES = 5;
  private static readonly PRODUCT_SELECTORS = {
    container: [
      '.product',
      '.product-item',
      'li.type-product',
      'article.product',
      '.product-grid-item',
      '.woocommerce-loop-product',
      'li.product',
    ],
    title: [
      '.woocommerce-loop-product__title',
      'h2.woocommerce-loop-product__title',
      '.product-title',
      'h3.product-title',
      'h2',
      'h3',
      '.product-name',
    ],
    price: [
      '.price',
      '.woocommerce-Price-amount',
      'span.price',
      '.product-price',
      'bdi',
    ],
    image: 'img',
    link: 'a',
  };

  async canHandle(url: string): Promise<boolean> {
    try {
      const response = await axios.get(url, { timeout: 5000 });
      const html = response.data.toLowerCase();
      return html.includes('woocommerce') || html.includes('wp-content');
    } catch {
      return false;
    }
  }

  async scrape(url: string): Promise<ScrapeResult> {
    try {
      let products = await this.fetchAllProducts(url);

      // Si no encontró productos, intenta con rutas comunes de WooCommerce
      if (products.length === 0) {
        console.log('[WooCommerce] No products found on main page, trying common shop URLs...');
        const shopUrls = this.getCommonShopUrls(url);

        for (const shopUrl of shopUrls) {
          console.log(`[WooCommerce] Trying: ${shopUrl}`);
          const shopProducts = await this.fetchAllProducts(shopUrl);

          if (shopProducts.length > 0) {
            products = shopProducts;
            break;
          }
        }
      }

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

  private getCommonShopUrls(baseUrl: string): string[] {
    const url = new URL(baseUrl);
    const base = `${url.protocol}//${url.host}`;

    return [
      `${base}/shop/`,
      `${base}/tienda/`,
      `${base}/productos/`,
      `${base}/store/`,
      `${base}/ropa-mujer/`,
      `${base}/categoria-producto/`,
    ];
  }

  private async fetchAllProducts(baseUrl: string): Promise<Product[]> {
    const allProducts: Product[] = [];
    let page = 1;
    let consecutiveEmptyPages = 0;

    console.log(`[WooCommerce] Starting scraping from: ${baseUrl}`);

    while (page <= WooCommerceHtmlScraper.MAX_PAGES && consecutiveEmptyPages < 2) {
      console.log(`[WooCommerce] Fetching page ${page}...`);

      const products = await this.fetchProductsPage(baseUrl, page);

      if (products.length === 0) {
        consecutiveEmptyPages++;
        console.log(`[WooCommerce] Page ${page} returned 0 products (empty count: ${consecutiveEmptyPages})`);
      } else {
        consecutiveEmptyPages = 0;
        console.log(`[WooCommerce] Page ${page} returned ${products.length} products`);
        allProducts.push(...products);
      }

      page++;
    }

    console.log(`[WooCommerce] Total products before deduplication: ${allProducts.length}`);
    const deduplicated = this.removeDuplicates(allProducts);
    console.log(`[WooCommerce] Total products after deduplication: ${deduplicated.length}`);

    return deduplicated;
  }

  private async fetchProductsPage(baseUrl: string, page: number): Promise<Product[]> {
    const url = this.buildPageUrl(baseUrl, page);

    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ProductScraper/1.0)',
      },
    });

    return this.parseHtml(response.data, baseUrl);
  }

  private parseHtml(html: string, baseUrl: string): Product[] {
    const $ = cheerio.load(html);
    const products: Product[] = [];

    const containerSelector = WooCommerceHtmlScraper.PRODUCT_SELECTORS.container.join(', ');
    const $products = $(containerSelector);

    console.log(`[WooCommerce] Found ${$products.length} products with selector: ${containerSelector}`);

    $products.each((_, element) => {
      const product = this.extractProduct($, element as Element, baseUrl);
      if (product) {
        products.push(product);
      }
    });

    return products;
  }

  private extractProduct($: cheerio.CheerioAPI, element: Element, baseUrl: string): Product | null {
    const $element = $(element);

    try {
      const title = this.extractTitle($element);
      const price = this.extractPrice($element);
      const image = this.extractImage($element, baseUrl);
      const url = this.extractUrl($element, baseUrl);

      if (!title || !url) {
        console.log(`[WooCommerce] Skipping product - missing title or URL`);
        return null;
      }

      return {
        id: this.generateId(url),
        title,
        price: price || '0',
        image: image || '/placeholder.png',
        url,
        currency: 'USD',
        description: '',
      };
    } catch (error) {
      console.error(`[WooCommerce] Error extracting product:`, error);
      return null;
    }
  }

  private extractTitle($element: cheerio.Cheerio<Element>): string {
    const titleSelector = WooCommerceHtmlScraper.PRODUCT_SELECTORS.title.join(', ');
    return $element
      .find(titleSelector)
      .first()
      .text()
      .trim();
  }

  private extractPrice($element: cheerio.Cheerio<Element>): string {
    const priceSelector = WooCommerceHtmlScraper.PRODUCT_SELECTORS.price.join(', ');
    const priceText = $element
      .find(priceSelector)
      .first()
      .text()
      .trim();

    return priceText.replace(/[^\d.,]/g, '');
  }

  private extractImage($element: cheerio.Cheerio<Element>, baseUrl: string): string {
    const imgSrc = $element
      .find(WooCommerceHtmlScraper.PRODUCT_SELECTORS.image)
      .first()
      .attr('src') || '';

    return this.normalizeImageUrl(imgSrc, baseUrl);
  }

  private extractUrl($element: cheerio.Cheerio<Element>, baseUrl: string): string {
    const href = $element
      .find(WooCommerceHtmlScraper.PRODUCT_SELECTORS.link)
      .first()
      .attr('href') || '';

    return this.normalizeUrl(href, baseUrl);
  }

  private normalizeImageUrl(imgUrl: string, baseUrl: string): string {
    if (imgUrl.startsWith('http')) {
      return imgUrl;
    }

    if (imgUrl.startsWith('//')) {
      return `https:${imgUrl}`;
    }

    if (imgUrl.startsWith('/')) {
      const base = new URL(baseUrl);
      return `${base.protocol}//${base.host}${imgUrl}`;
    }

    return imgUrl;
  }

  private normalizeUrl(href: string, baseUrl: string): string {
    if (href.startsWith('http')) {
      return href;
    }

    if (href.startsWith('/')) {
      const base = new URL(baseUrl);
      return `${base.protocol}//${base.host}${href}`;
    }

    return `${baseUrl}/${href}`;
  }

  private buildPageUrl(baseUrl: string, page: number): string {
    if (page === 1) return baseUrl;

    const url = new URL(baseUrl);

    // Intenta diferentes formatos de paginación
    if (url.pathname.endsWith('/')) {
      // Formato: /shop/page/2/
      return `${baseUrl}page/${page}/`;
    } else if (url.searchParams.toString()) {
      // Formato: ?categoria=x&page=2
      url.searchParams.set('page', String(page));
      return url.toString();
    } else {
      // Formato: /shop?page=2
      return `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}page=${page}`;
    }
  }

  private generateId(url: string): string {
    return Buffer.from(url).toString('base64').substring(0, 16);
  }

  private removeDuplicates(products: Product[]): Product[] {
    const seen = new Set<string>();
    return products.filter((product) => {
      if (seen.has(product.id)) {
        return false;
      }
      seen.add(product.id);
      return true;
    });
  }

  private handleError(error: any): ScrapeResult {
    const errorMessage = error.response?.data?.message || error.message || 'Error desconocido';

    return {
      success: false,
      products: [],
      error: `Error al scrapear WooCommerce: ${errorMessage}`,
      platform: 'woocommerce',
      totalFound: 0,
    };
  }
}
