'use server';

import { ProductRepository } from '@/app/lib/repositories/product-repository';
import { getCurrentUserId } from '@/app/lib/auth/middleware';

// Server Actions para consultar datos de la base de datos

const repository = new ProductRepository();

// Obtener todas las sesiones de scraping del usuario actual
export async function getSessions(page: number = 1) {
  try {
    const userId = await getCurrentUserId();
    return await repository.getAllSessions(page, 10, userId);
  } catch (error) {
    console.error('[DB] Error fetching sessions:', error);
    return { sessions: [], total: 0, page, totalPages: 0 };
  }
}

// Obtener productos de una sesión específica (verificando que pertenezca al usuario)
export async function getProductsBySession(sessionId: string, page: number = 1) {
  try {
    const userId = await getCurrentUserId();
    return await repository.getProductsBySession(sessionId, page, 20, userId);
  } catch (error) {
    console.error('[DB] Error fetching products by session:', error);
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
      totalSessions: 0,
      totalProducts: 0,
      byPlatform: {},
    };
  }
}

// Eliminar una sesión (verificando que pertenezca al usuario)
export async function deleteSession(sessionId: string) {
  try {
    const userId = await getCurrentUserId();
    await repository.deleteSession(sessionId, userId);
    return { success: true };
  } catch (error) {
    console.error('[DB] Error deleting session:', error);
    return { success: false, error: 'Failed to delete session' };
  }
}
