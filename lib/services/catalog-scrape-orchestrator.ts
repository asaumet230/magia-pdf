import { ScrapeResult, ScraperConfig } from '@/interfaces/product';
import { PlatformDetector } from '../detectors/platform-detector';
import { ScraperFactory } from '../factories/scraper-factory';
import { UrlValidator } from '../validators/url-validator';

// Single Responsibility: Orquesta el proceso de scraping
export class CatalogScrapeOrchestrator {
  private platformDetector: PlatformDetector;

  constructor() {
    this.platformDetector = new PlatformDetector();
  }

  async scrape(url: string, config?: ScraperConfig): Promise<ScrapeResult> {
    const validationResult = this.validateUrl(url);
    if (!validationResult.isValid) {
      return this.createErrorResult(validationResult.error!);
    }

    const normalizedUrl = UrlValidator.normalize(url);
    const platform = await this.platformDetector.detect(normalizedUrl);

    if (platform === 'unknown') {
      return this.createErrorResult(
        'No se pudo detectar la plataforma. Verifica que sea una tienda Shopify o WooCommerce.'
      );
    }

    const scraper = ScraperFactory.getScraper(platform, config);
    if (!scraper) {
      return this.createErrorResult(`No hay scraper disponible para: ${platform}`);
    }

    const canHandle = await scraper.canHandle(normalizedUrl);
    if (!canHandle) {
      return this.createErrorResult(
        `El scraper de ${platform} no puede procesar esta URL. Verifica que sea una tienda válida.`
      );
    }

    return await scraper.scrape(normalizedUrl);
  }

  private validateUrl(url: string): { isValid: boolean; error?: string } {
    if (!url || url.trim() === '') {
      return { isValid: false, error: 'La URL no puede estar vacía' };
    }

    if (!UrlValidator.isValid(url) && !UrlValidator.isValid(UrlValidator.normalize(url))) {
      return { isValid: false, error: 'La URL no es válida' };
    }

    return { isValid: true };
  }

  private createErrorResult(message: string): ScrapeResult {
    return {
      success: false,
      products: [],
      error: message,
      totalFound: 0,
    };
  }
}
