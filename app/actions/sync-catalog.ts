'use server';

import { getCurrentUserId } from '@/lib/auth/middleware';
import { UrlValidator } from '@/lib/validators/url-validator';
import { prisma } from '@/lib/database/prisma-client';
import {
  runCatalogSync,
  CatalogSyncResult,
} from '@/lib/services/catalog-sync-service';
import {
  saveShopifyCredentials,
  saveWooCommerceCredentials,
} from '@/app/actions/credentials-actions';

export interface CatalogSyncRequest {
  url: string;
  catalogName?: string;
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

export type { CatalogSyncResult };

export interface CatalogSyncJobStatus {
  status: string;
  progress: number;
  catalogId?: string | null;
  error?: string | null;
}

export async function syncCatalog(input: CatalogSyncRequest): Promise<CatalogSyncResult> {
  try {
    const userId = await getCurrentUserId();
    await persistCredentials(input);
    return await runCatalogSync(userId, {
      url: input.url,
      catalogName: input.catalogName,
      woocommerceCredentials: input.woocommerceCredentials
        ? {
            consumerKey: input.woocommerceCredentials.consumerKey,
            consumerSecret: input.woocommerceCredentials.consumerSecret,
          }
        : undefined,
    });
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

async function persistCredentials(input: CatalogSyncRequest) {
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

export async function requestCatalogSyncJob(
  input: CatalogSyncRequest
): Promise<{ success: boolean; jobId?: string; error?: string }> {
  try {
    const userId = await getCurrentUserId();

    if (!input.url) {
      return { success: false, error: 'La URL es obligatoria' };
    }

    await persistCredentials(input);

    const job = await prisma.catalogJob.create({
      data: {
        userId,
        status: 'PENDING',
        jobType: 'SYNC',
        progress: 0,
        sourceUrl: UrlValidator.normalize(input.url),
        platform: input.shopifyCredentials ? 'shopify' : input.woocommerceCredentials ? 'woocommerce' : null,
        requestedCatalogName: input.catalogName?.trim() || null,
      },
    });

    const { processCatalogSync } = await import('@/lib/jobs/catalog-sync');
    processCatalogSync(job.id).catch((err) =>
      console.error('[Catalog Sync] Background sync failed', err)
    );

    return { success: true, jobId: job.id };
  } catch (error: any) {
    console.error('[Catalog Sync] Error creating job:', error);
    return { success: false, error: error.message || 'Error al iniciar sincronizacion' };
  }
}

export async function getCatalogSyncStatus(
  jobId: string
): Promise<CatalogSyncJobStatus | null> {
  try {
    const userId = await getCurrentUserId();
    const job = await prisma.catalogJob.findFirst({
      where: {
        id: jobId,
        userId,
        jobType: 'SYNC',
      },
      select: {
        status: true,
        progress: true,
        catalogId: true,
        error: true,
      },
    });

    if (!job) {
      return null;
    }

    return {
      status: job.status,
      progress: job.progress,
      catalogId: job.catalogId,
      error: job.error,
    };
  } catch (error) {
    console.error('[Catalog Sync] Error fetching status:', error);
    return null;
  }
}
