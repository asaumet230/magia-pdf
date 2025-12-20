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
}

export const buildSourceOptions = ({
  hasShopifyConfig,
  hasWooCommerceConfig,
}: BuildSourceOptionsParams): SourceOption[] => [
    {
      id: 'shopify',
      label: 'Shopify',
      icon: ShoppingBag,
      imagePath: '/images/Shopify.webp',
      badge: hasShopifyConfig ? undefined : 'Más popular',
      description: hasShopifyConfig
        ? 'Conectado - Click para scrapear'
        : 'Conecta tu tienda en 2 minutos',
      setupTime: '2 min',
      difficulty: 'easy',
      disabled: false,
    },
    {
      id: 'woocommerce',
      label: 'WooCommerce',
      icon: Store,
      imagePath: '/images/Woocommerce.webp',
      description: hasWooCommerceConfig
        ? 'Conectado - Click para scrapear'
        : 'Para tiendas WordPress',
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
