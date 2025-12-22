import {
  ShoppingBag,
  Store,
  FileSpreadsheet,
  Sparkles,
} from 'lucide-react';
import { SourceOption } from '@/components/catalog';

interface BuildSourceOptionsParams {
  hasShopifyConfig: boolean;
  hasWooCommerceConfig: boolean;
  syncingSource?: 'shopify' | 'woocommerce' | null;
  syncingProgress?: number | null;
}

export const buildSourceOptions = ({
  hasShopifyConfig,
  hasWooCommerceConfig,
  syncingSource,
  syncingProgress,
}: BuildSourceOptionsParams): SourceOption[] => [
    {
      id: 'shopify',
      label: 'Shopify',
      icon: ShoppingBag,
      imagePath: '/images/Shopify.webp',
      badge:
        syncingSource === 'shopify'
          ? `Sincronizando ${Math.min(Math.max(syncingProgress ?? 0, 0), 100)}%`
          : hasShopifyConfig
            ? 'Conectado'
            : 'Más popular',
      status: syncingSource === 'shopify' ? 'syncing' : hasShopifyConfig ? 'connected' : undefined,
      description: hasShopifyConfig
        ? 'Tienda Shopify Conectada'
        : syncingSource === 'shopify'
          ? `Sincronizando ${Math.min(Math.max(syncingProgress ?? 0, 0), 100)}%`
          : 'Conecta Tienda Shopify',
      setupTime: '2 min',
      difficulty: 'easy',
      disabled: false,
    },
    {
      id: 'woocommerce',
      label: 'WooCommerce',
      icon: Store,
      imagePath: '/images/Woocommerce.webp',
      badge:
        syncingSource === 'woocommerce'
          ? `Sincronizando ${Math.min(Math.max(syncingProgress ?? 0, 0), 100)}%`
          : hasWooCommerceConfig
            ? 'Conectado'
            : undefined,
      status: syncingSource === 'woocommerce' ? 'syncing' : hasWooCommerceConfig ? 'connected' : undefined,
      description: hasWooCommerceConfig
        ? 'Tienda WooCommerce Conectada'
        : syncingSource === 'woocommerce'
          ? `Sincronizando ${Math.min(Math.max(syncingProgress ?? 0, 0), 100)}%`
          : 'Conecta Tienda WooCommerce',
      setupTime: '3 min',
      difficulty: 'easy',
      disabled: false,
    },
    {
      id: 'csv-images',
      label: 'CSV o Excel + Imágenes',
      icon: FileSpreadsheet,
      imagePath: '/images/Excel.webp',
      description: 'Sube tus archivos',
      setupTime: '5 min',
      difficulty: 'medium',
      disabled: false,
    },
    {
      id: 'csv-ai',
      label: 'CSV o Excel + IA',
      icon: Sparkles,
      imagePath: '/images/AI.webp',
      badge: 'Beta',
      description: 'La IA genera las imágenes',
      setupTime: '10 min',
      difficulty: 'medium',
      isPremium: true,
      disabled: false,
    },
  ];
