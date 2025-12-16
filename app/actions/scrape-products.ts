'use server';

import { ScrapeResult, ScraperConfig } from '@/app/types/product';
import { ScraperOrchestrator } from '@/app/lib/services/scraper-orchestrator';
import { ProductRepository } from '@/app/lib/repositories/product-repository';
import { ProductPersistenceService } from '@/app/lib/services/product-persistence-service';
import { getCurrentUserId } from '@/app/lib/auth/middleware';
import { getCredentials } from './credentials-actions';

// Server Action: Punto de entrada para el scraping desde el cliente
export async function scrapeProducts(url: string, config?: ScraperConfig): Promise<ScrapeResult> {
  try {
    // 1. Obtener el usuario autenticado
    const userId = await getCurrentUserId();

    // 2. Si no hay credenciales en config, usar las guardadas del usuario
    let finalConfig = config;

    if (!config?.woocommerceCredentials) {
      const userCredentials = await getCredentials();

      if (userCredentials?.wooCommerceConsumerKey && userCredentials?.wooCommerceConsumerSecret) {
        finalConfig = {
          ...config,
          url,
          woocommerceCredentials: {
            consumerKey: userCredentials.wooCommerceConsumerKey,
            consumerSecret: userCredentials.wooCommerceConsumerSecret,
          },
        };
      }
    }

    // 3. Ejecutar scraping
    const orchestrator = new ScraperOrchestrator();
    const result = await orchestrator.scrape(url, finalConfig);

    // 4. Guardar resultado en base de datos (en background, no bloqueante)
    try {
      const repository = new ProductRepository();
      const persistenceService = new ProductPersistenceService(repository);

      // Guardar en background con el userId
      persistenceService.saveScrapeResult(url, result, userId).catch((error) => {
        console.error('[DB] Failed to persist scrape result:', error);
      });

      console.log('[Scraping] Results will be saved to database in background');
    } catch (dbError) {
      // Si falla la persistencia, no afecta el scraping
      console.error('[DB] Error setting up persistence:', dbError);
    }

    return result;
  } catch (error: any) {
    console.error('Scraping error:', error);

    return {
      success: false,
      products: [],
      error: error.message || 'Error inesperado al scrapear productos',
      totalFound: 0,
    };
  }
}
