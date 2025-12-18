'use server';

import { prisma } from '@/lib/database/prisma-client';
import { getCurrentUserId } from '@/lib/auth/middleware';

export interface CatalogSummary {
  id: string;
  catalogName: string;
  platform: 'shopify' | 'woocommerce' | 'csv';
  url: string;
  status: 'connected' | 'error' | 'active';
  totalProducts: number;
  totalImages: number;
  totalCategories: number;
  totalValue: number;
  lastSync: Date;
  isActive: boolean;
  createdAt: Date;
}

/**
 * Get all catalogs for the current user
 */
export async function getAllCatalogs(options?: {
  includeArchived?: boolean;
  limit?: number;
}): Promise<CatalogSummary[]> {
  try {
    const userId = await getCurrentUserId();

    const scrapeSessions = await prisma.scrapeSession.findMany({
      where: {
        userId,
        ...(options?.includeArchived ? {} : { isActive: true }),
      },
      orderBy: {
        lastSyncAt: 'desc',
      },
      take: options?.limit,
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    return scrapeSessions.map((session) => ({
      id: session.id,
      catalogName: session.catalogName,
      platform: session.platform as 'shopify' | 'woocommerce' | 'csv',
      url: session.url,
      status:
        session.status === 'success'
          ? session.platform === 'csv'
            ? 'active'
            : 'connected'
          : 'error',
      totalProducts: session.totalFound,
      totalImages: session.totalImages,
      totalCategories: session.totalCategories,
      totalValue: session.totalValue,
      lastSync: session.lastSyncAt,
      isActive: session.isActive,
      createdAt: session.createdAt,
    }));
  } catch (error) {
    console.error('[Catalogs] Error fetching all catalogs:', error);
    return [];
  }
}

/**
 * Get a single catalog by ID
 */
export async function getCatalogById(
  catalogId: string
): Promise<CatalogSummary | null> {
  try {
    const userId = await getCurrentUserId();

    const session = await prisma.scrapeSession.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!session) return null;

    return {
      id: session.id,
      catalogName: session.catalogName,
      platform: session.platform as 'shopify' | 'woocommerce' | 'csv',
      url: session.url,
      status:
        session.status === 'success'
          ? session.platform === 'csv'
            ? 'active'
            : 'connected'
          : 'error',
      totalProducts: session.totalFound,
      totalImages: session.totalImages,
      totalCategories: session.totalCategories,
      totalValue: session.totalValue,
      lastSync: session.lastSyncAt,
      isActive: session.isActive,
      createdAt: session.createdAt,
    };
  } catch (error) {
    console.error('[Catalogs] Error fetching catalog:', error);
    return null;
  }
}

/**
 * Update catalog name
 */
export async function updateCatalogName(
  catalogId: string,
  newName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getCurrentUserId();

    // Verify ownership
    const session = await prisma.scrapeSession.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!session) {
      return { success: false, error: 'Catálogo no encontrado' };
    }

    // Update name
    await prisma.scrapeSession.update({
      where: { id: catalogId },
      data: { catalogName: newName },
    });

    return { success: true };
  } catch (error) {
    console.error('[Catalogs] Error updating catalog name:', error);
    return { success: false, error: 'Error al actualizar el nombre' };
  }
}

/**
 * Archive/Unarchive catalog
 */
export async function toggleCatalogActive(
  catalogId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getCurrentUserId();

    const session = await prisma.scrapeSession.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!session) {
      return { success: false, error: 'Catálogo no encontrado' };
    }

    await prisma.scrapeSession.update({
      where: { id: catalogId },
      data: { isActive: !session.isActive },
    });

    return { success: true };
  } catch (error) {
    console.error('[Catalogs] Error toggling catalog status:', error);
    return { success: false, error: 'Error al cambiar el estado' };
  }
}

/**
 * Delete catalog and all its products
 */
export async function deleteCatalog(
  catalogId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getCurrentUserId();

    // Verify ownership
    const session = await prisma.scrapeSession.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!session) {
      return { success: false, error: 'Catálogo no encontrado' };
    }

    // Delete catalog (cascade will delete products)
    await prisma.scrapeSession.delete({
      where: { id: catalogId },
    });

    return { success: true };
  } catch (error) {
    console.error('[Catalogs] Error deleting catalog:', error);
    return { success: false, error: 'Error al eliminar el catálogo' };
  }
}

/**
 * Get products for a specific catalog
 */
export async function getProductsByCatalogId(catalogId: string) {
  try {
    const userId = await getCurrentUserId();

    // Verify ownership
    const session = await prisma.scrapeSession.findFirst({
      where: {
        id: catalogId,
        userId,
      },
      include: {
        products: {
          select: {
            id: true,
            title: true,
            price: true,
            currency: true,
            image: true,
            description: true,
            shortDescription: true,
            platform: true,
            sku: true,
            stock: true,
            stockStatus: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!session) return null;

    return {
      catalogId: session.id,
      catalogName: session.catalogName,
      platform: session.platform,
      products: session.products,
      storeName: session.user.name || 'Mi Tienda',
      userEmail: session.user.email,
      userName: session.user.name,
      totalProducts: session.products.length,
    };
  } catch (error) {
    console.error('[Catalogs] Error fetching products by catalog:', error);
    return null;
  }
}

/**
 * Sync/re-scrape a catalog (for Shopify/WooCommerce)
 */
export async function syncCatalog(
  catalogId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const userId = await getCurrentUserId();

    const session = await prisma.scrapeSession.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!session) {
      return { success: false, error: 'Catálogo no encontrado' };
    }

    // Can only sync Shopify/WooCommerce, not CSV
    if (session.platform === 'csv') {
      return {
        success: false,
        error: 'No se puede sincronizar un catálogo CSV',
      };
    }

    // Import scraper and re-run
    const { scrapeProducts } = await import('@/app/actions/scrape-products');

    // This will create a NEW session, we might want to modify scrapeProducts
    // to accept a sessionId parameter to update existing session
    // For now, just trigger a new scrape
    const result = await scrapeProducts(session.url);

    if (result.success) {
      // Update lastSyncAt
      await prisma.scrapeSession.update({
        where: { id: catalogId },
        data: { lastSyncAt: new Date() },
      });
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error('[Catalogs] Error syncing catalog:', error);
    return { success: false, error: 'Error al sincronizar' };
  }
}
