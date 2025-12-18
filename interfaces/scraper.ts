import { Product, ScrapeResult } from './product';

// Interface segregation principle: cada scraper implementa esta interfaz
export interface IScraper {
  scrape(url: string): Promise<ScrapeResult>;
  canHandle(url: string): Promise<boolean>;
}

export interface IPlatformDetector {
  detect(url: string): Promise<string>;
}
