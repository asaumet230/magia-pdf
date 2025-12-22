import { ScrapeResult, ScraperConfig } from '@/interfaces/product';
import { CatalogScrapeOrchestrator } from '@/lib/services/catalog-scrape-orchestrator';
import { ProductRepository } from '@/lib/repositories/product-repository';
import { ProductPersistenceService } from '@/lib/services/product-persistence-service';
import { prisma } from '@/lib/database/prisma-client';
import { UrlValidator } from '@/lib/validators/url-validator';

export interface CatalogSyncInput {
  url: string;
  catalogName?: string;
  woocommerceCredentials?: {
    consumerKey: string;
    consumerSecret: string;
  };
}

export interface CatalogSyncResult extends ScrapeResult {
  catalogId?: string;
}

export async function runCatalogSync(
  userId: string,
  input: CatalogSyncInput
): Promise<CatalogSyncResult> {
  const config = await buildScraperConfig(userId, input);
  const orchestrator = new CatalogScrapeOrchestrator();
  const result = await orchestrator.scrape(config.url, config);

  if (!result.success) {
    return result;
  }

  const repository = new ProductRepository();
  const persistenceService = new ProductPersistenceService(repository);
  const catalogId = await persistenceService.saveScrapeResult(
    config.url,
    result,
    userId,
    input.catalogName
  );

  return { ...result, catalogId };
}

async function buildScraperConfig(
  userId: string,
  input: CatalogSyncInput
): Promise<ScraperConfig> {
  const normalizedUrl = UrlValidator.normalize(input.url.trim());
  const config: ScraperConfig = { url: normalizedUrl };

  if (input.woocommerceCredentials) {
    config.woocommerceCredentials = input.woocommerceCredentials;
    return config;
  }

  const stored = await prisma.userCredentials.findUnique({
    where: { userId },
    select: {
      wooCommerceConsumerKey: true,
      wooCommerceConsumerSecret: true,
    },
  });

  if (stored?.wooCommerceConsumerKey && stored?.wooCommerceConsumerSecret) {
    config.woocommerceCredentials = {
      consumerKey: stored.wooCommerceConsumerKey,
      consumerSecret: stored.wooCommerceConsumerSecret,
    };
  }

  return config;
}
