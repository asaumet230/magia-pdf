import axios from 'axios';
import { IPlatformDetector } from '@/interfaces/scraper';
import { PlatformType } from '@/interfaces/product';

// Single Responsibility: Solo detecta la plataforma
export class PlatformDetector implements IPlatformDetector {
  private static readonly SHOPIFY_INDICATORS = [
    '/products.json',
    'cdn.shopify.com',
    'myshopify.com',
  ];

  private static readonly WOOCOMMERCE_INDICATORS = [
    'woocommerce',
    'wp-content',
    'wp-json',
  ];

  async detect(url: string): Promise<PlatformType> {
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; ProductScraper/1.0)',
        },
      });

      const html = response.data.toLowerCase();
      const headers = JSON.stringify(response.headers).toLowerCase();

      if (this.isShopify(html, headers)) {
        return 'shopify';
      }

      if (this.isWooCommerce(html, headers)) {
        return 'woocommerce';
      }

      return 'unknown';
    } catch (error) {
      console.error('Platform detection error:', error);
      return 'unknown';
    }
  }

  private isShopify(html: string, headers: string): boolean {
    return PlatformDetector.SHOPIFY_INDICATORS.some(
      (indicator) => html.includes(indicator) || headers.includes(indicator)
    );
  }

  private isWooCommerce(html: string, headers: string): boolean {
    return PlatformDetector.WOOCOMMERCE_INDICATORS.some(
      (indicator) => html.includes(indicator) || headers.includes(indicator)
    );
  }
}
