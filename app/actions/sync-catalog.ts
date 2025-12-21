'use server';

import { ScrapeResult, ScraperConfig } from '@/interfaces/product';
import { CatalogScrapeOrchestrator } from '@/lib/services/catalog-scrape-orchestrator';
import { ProductRepository } from '@/lib/repositories/product-repository';
import { ProductPersistenceService } from '@/lib/services/product-persistence-service';
import { getCurrentUserId } from '@/lib/auth/middleware';
import { UrlValidator } from '@/lib/validators/url-validator';
import {
  getCredentials,
  saveShopifyCredentials,
  saveWooCommerceCredentials,
} from '@/app/actions/credentials-actions';

export interface CatalogSyncInput {
  url: string;
  shopifyCredentials?: {
    accessToken: string;
    shopDomain: string;
  };
  woocommerceCredentials?: {
    consumerKey: string;
    consumerSecret: string;
    storeUrl: string;
  };
}

export interface CatalogSyncResult extends ScrapeResult {
  catalogId?: string;
}

export async function syncCatalog(input: CatalogSyncInput): Promise<CatalogSyncResult> {
  try {
    const userId = await getCurrentUserId();
    const config = await buildScraperConfig(input);

    const orchestrator = new CatalogScrapeOrchestrator();
    const result = await orchestrator.scrape(config.url, config);

    if (!result.success) {
      return result;
    }

    await persistCredentials(input);

    const repository = new ProductRepository();
    const persistenceService = new ProductPersistenceService(repository);
    const catalogId = await persistenceService.saveScrapeResult(config.url, result, userId);

    return { ...result, catalogId };
  } catch (error: any) {
    console.error('[Catalog Sync] Error:', error);
    return {
      success: false,
      products: [],
      error: error.message || 'Error al sincronizar el catalogo',
      totalFound: 0,
    };
  }
}

async function buildScraperConfig(input: CatalogSyncInput): Promise<ScraperConfig> {
  const normalizedUrl = UrlValidator.normalize(input.url.trim());
  const config: ScraperConfig = { url: normalizedUrl };

  if (input.woocommerceCredentials) {
    config.woocommerceCredentials = {
      consumerKey: input.woocommerceCredentials.consumerKey,
      consumerSecret: input.woocommerceCredentials.consumerSecret,
    };
    return config;
  }

  const stored = await getCredentials();
  if (stored?.wooCommerceConsumerKey && stored?.wooCommerceConsumerSecret) {
    config.woocommerceCredentials = {
      consumerKey: stored.wooCommerceConsumerKey,
      consumerSecret: stored.wooCommerceConsumerSecret,
    };
  }

  return config;
}

async function persistCredentials(input: CatalogSyncInput) {
  if (input.shopifyCredentials) {
    await saveShopifyCredentials(
      input.shopifyCredentials.accessToken,
      input.shopifyCredentials.shopDomain
    );
  }

  if (input.woocommerceCredentials) {
    await saveWooCommerceCredentials(
      input.woocommerceCredentials.consumerKey,
      input.woocommerceCredentials.consumerSecret,
      UrlValidator.normalize(input.woocommerceCredentials.storeUrl)
    );
  }
}
