import { IScraper } from '@/interfaces/scraper';
import { ScrapeResult } from '@/interfaces/product';
import { WooCommerceCredentials } from '@/interfaces/woocommerce';
import { WooCommerceApiScraper } from './woocommerce-api-scraper';
import { WooCommerceHtmlScraper } from './woocommerce-html-scraper';

// Strategy Pattern: Usa API si tiene credenciales, sino usa HTML scraping
// Single Responsibility: Solo orquesta entre API y HTML scraper
export class WooCommerceScraper implements IScraper {
  private apiScraper: WooCommerceApiScraper;
  private htmlScraper: WooCommerceHtmlScraper;

  constructor(credentials?: WooCommerceCredentials) {
    this.apiScraper = new WooCommerceApiScraper(credentials);
    this.htmlScraper = new WooCommerceHtmlScraper();
  }

  async canHandle(url: string): Promise<boolean> {
    // Intenta con API primero
    const canHandleApi = await this.apiScraper.canHandle(url);
    if (canHandleApi) {
      return true;
    }

    // Fallback a HTML
    return this.htmlScraper.canHandle(url);
  }

  async scrape(url: string): Promise<ScrapeResult> {
    console.log('[WooCommerce] Starting hybrid scraping...');

    // Intenta con API primero si hay credenciales
    const canUseApi = await this.apiScraper.canHandle(url);

    if (canUseApi) {
      console.log('[WooCommerce] Using API scraper...');
      const apiResult = await this.apiScraper.scrape(url);

      if (apiResult.success && apiResult.products.length > 0) {
        console.log(`[WooCommerce] API scraper succeeded with ${apiResult.products.length} products`);
        return apiResult;
      }

      console.log('[WooCommerce] API scraper failed or returned no products, falling back to HTML...');
    }

    // Fallback a HTML scraping
    console.log('[WooCommerce] Using HTML scraper...');
    return this.htmlScraper.scrape(url);
  }
}
