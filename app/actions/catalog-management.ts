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

    const catalogs = await prisma.catalog.findMany({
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
        products: {
          select: {
            image: true,
            categories: true,
          },
        },
      },
    });

    return catalogs.map((catalog) => {
      // Count products with images
      const totalImages = catalog.products.filter(
        (product) => product.image && product.image.trim() !== ''
      ).length;

      // Calculate total categories dynamically
      const categorySet = new Set<string>();
      for (const product of catalog.products) {
        const categories = product.categories as Array<{ name?: string }> | null;
        if (Array.isArray(categories)) {
          categories.forEach((category) => {
            if (category?.name) categorySet.add(category.name);
          });
        }
      }

      return {
        id: catalog.id,
        catalogName: catalog.catalogName,
        platform: catalog.platform as 'shopify' | 'woocommerce' | 'csv',
        url: catalog.url,
        status:
          catalog.status === 'success'
            ? catalog.platform === 'csv'
              ? 'active'
              : 'connected'
            : 'error',
        totalProducts: catalog.totalFound,
        totalImages: totalImages,
        totalCategories: categorySet.size,
        totalValue: catalog.totalValue,
        lastSync: catalog.lastSyncAt,
        isActive: catalog.isActive,
        createdAt: catalog.createdAt,
      };
    });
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

    const catalog = await prisma.catalog.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!catalog) return null;

    return {
      id: catalog.id,
      catalogName: catalog.catalogName,
      platform: catalog.platform as 'shopify' | 'woocommerce' | 'csv',
      url: catalog.url,
      status:
        catalog.status === 'success'
          ? catalog.platform === 'csv'
            ? 'active'
            : 'connected'
          : 'error',
      totalProducts: catalog.totalFound,
      totalImages: catalog.totalImages,
      totalCategories: catalog.totalCategories,
      totalValue: catalog.totalValue,
      lastSync: catalog.lastSyncAt,
      isActive: catalog.isActive,
      createdAt: catalog.createdAt,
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
    const catalog = await prisma.catalog.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!catalog) {
      return { success: false, error: 'Catálogo no encontrado' };
    }

    // Update name
    await prisma.catalog.update({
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

    const catalog = await prisma.catalog.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!catalog) {
      return { success: false, error: 'Catálogo no encontrado' };
    }

    await prisma.catalog.update({
      where: { id: catalogId },
      data: { isActive: !catalog.isActive },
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
    const catalog = await prisma.catalog.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!catalog) {
      return { success: false, error: 'Catálogo no encontrado' };
    }

    // Delete catalog (cascade will delete products)
    await prisma.catalog.delete({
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
    const catalog = await prisma.catalog.findFirst({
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

    if (!catalog) return null;

    return {
      catalogId: catalog.id,
      catalogName: catalog.catalogName,
      platform: catalog.platform,
      products: catalog.products,
      storeName: catalog.user.name || 'Mi Tienda',
      userEmail: catalog.user.email,
      userName: catalog.user.name,
      totalProducts: catalog.products.length,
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

    const catalog = await prisma.catalog.findFirst({
      where: {
        id: catalogId,
        userId,
      },
    });

    if (!catalog) {
      return { success: false, error: 'Catálogo no encontrado' };
    }

    // Can only sync Shopify/WooCommerce, not CSV
    if (catalog.platform === 'csv') {
      return {
        success: false,
        error: 'No se puede sincronizar un catálogo CSV',
      };
    }

    // Import scraper and re-run
    const { syncCatalog: syncCatalogFromStore } = await import('@/app/actions/sync-catalog');

    // This will create a NEW catalog, we might want to allow syncCatalog
    // to accept a catalogId parameter to update existing catalog
    // For now, just trigger a new scrape
    const result = await syncCatalogFromStore({ url: catalog.url });

    if (result.success) {
      // Update lastSyncAt
      await prisma.catalog.update({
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
