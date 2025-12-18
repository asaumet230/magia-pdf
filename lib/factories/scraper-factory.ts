import { IScraper } from '@/interfaces/scraper';
import { PlatformType, ScraperConfig } from '@/interfaces/product';
import { ShopifyScraper } from '../scrapers/shopify-scraper';
import { WooCommerceScraper } from '../scrapers/woocommerce-scraper';

// Factory Pattern: Crea el scraper apropiado según la plataforma
// Open/Closed: Fácil de extender agregando nuevos scrapers
export class ScraperFactory {
  static getScraper(platform: PlatformType, config?: ScraperConfig): IScraper | null {
    switch (platform) {
      case 'shopify':
        return new ShopifyScraper();

      case 'woocommerce':
        return new WooCommerceScraper(config?.woocommerceCredentials);

      default:
        return null;
    }
  }

  static getAllScrapers(config?: ScraperConfig): IScraper[] {
    return [
      new ShopifyScraper(),
      new WooCommerceScraper(config?.woocommerceCredentials),
    ];
  }
}
