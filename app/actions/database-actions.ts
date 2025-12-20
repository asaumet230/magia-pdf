'use server';

import { ProductRepository } from '@/lib/repositories/product-repository';
import { getCurrentUserId } from '@/lib/auth/middleware';

// Server Actions para consultar datos de la base de datos

const repository = new ProductRepository();

// Obtener todos los catálogos del usuario actual
export async function getCatalogs(page: number = 1) {
  try {
    const userId = await getCurrentUserId();
    return await repository.getAllCatalogs(page, 10, userId);
  } catch (error) {
    console.error('[DB] Error fetching catalogs:', error);
    return { catalogs: [], total: 0, page, totalPages: 0 };
  }
}

// Obtener productos de un catálogo específico (verificando que pertenezca al usuario)
export async function getProductsByCatalog(catalogId: string, page: number = 1) {
  try {
    const userId = await getCurrentUserId();
    return await repository.getProductsByCatalog(catalogId, page, 20, userId);
  } catch (error) {
    console.error('[DB] Error fetching products by catalog:', error);
    return { products: [], total: 0, page, totalPages: 0 };
  }
}

// Buscar productos por título (solo del usuario actual)
export async function searchProducts(query: string, page: number = 1) {
  try {
    const userId = await getCurrentUserId();
    return await repository.searchProducts(query, page, 20, userId);
  } catch (error) {
    console.error('[DB] Error searching products:', error);
    return { products: [], total: 0, page, totalPages: 0 };
  }
}

// Obtener estadísticas generales (solo del usuario actual)
export async function getStats() {
  try {
    const userId = await getCurrentUserId();
    return await repository.getStats(userId);
  } catch (error) {
    console.error('[DB] Error fetching stats:', error);
    return {
      totalCatalogs: 0,
      totalProducts: 0,
      byPlatform: {},
    };
  }
}

// Eliminar un catálogo (verificando que pertenezca al usuario)
export async function deleteCatalog(catalogId: string) {
  try {
    const userId = await getCurrentUserId();
    await repository.deleteCatalog(catalogId, userId);
    return { success: true };
  } catch (error) {
    console.error('[DB] Error deleting catalog:', error);
    return { success: false, error: 'Failed to delete catalog' };
  }
}
