'use client';

import { Package, Image as ImageIcon, Folder, DollarSign, Clock } from 'lucide-react';
import { StatItem } from './StatItem';
import { cn } from '@/lib/utils';

interface CatalogStatsCardProps {
  totalProducts: number;
  totalCategories: number;
  totalImages: number;
  totalValue?: number;
  currency?: string;
  lastSync?: Date | string;
  platform: 'shopify' | 'woocommerce' | 'csv';
  className?: string;
}

export function CatalogStatsCard({
  totalProducts,
  totalCategories,
  totalImages,
  totalValue,
  currency = 'USD',
  lastSync,
  platform,
  className,
}: CatalogStatsCardProps) {
  const lastSyncText = lastSync ? formatLastSync(lastSync) : null;
  const formattedValue = totalValue
    ? formatCurrency(totalValue, currency)
    : null;

  return (
    <div
      className={cn(
        'rounded-3xl border border-slate-200 bg-white/95 shadow-lg p-6 md:p-8',
        className
      )}
    >
      {/* Title */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
          <Package className="text-sky-500" size={24} />
          Estadísticas del Catálogo
        </h2>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatItem
          icon={Package}
          value={totalProducts}
          label="productos"
          variant="primary"
        />
        <StatItem
          icon={Folder}
          value={totalCategories}
          label="categorías"
          variant="default"
        />
        <StatItem
          icon={ImageIcon}
          value={totalImages}
          label="imágenes"
          variant="default"
        />
        {formattedValue && (
          <StatItem
            icon={DollarSign}
            value={formattedValue}
            label="valor total"
            variant="success"
          />
        )}
      </div>

      {/* Last Sync */}
      {lastSyncText && (
        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock size={16} className="text-slate-400" />
            <span>Última sincronización: {lastSyncText}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper functions
function formatLastSync(lastSync: Date | string): string {
  const date = typeof lastSync === 'string' ? new Date(lastSync) : lastSync;
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMins = Math.floor(diffInMs / 60000);
  const diffInHours = Math.floor(diffInMs / 3600000);
  const diffInDays = Math.floor(diffInMs / 86400000);

  if (diffInMins < 1) return 'justo ahora';
  if (diffInMins < 60)
    return `hace ${diffInMins} minuto${diffInMins > 1 ? 's' : ''}`;
  if (diffInHours < 24)
    return `hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
  if (diffInDays < 7)
    return `hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`;

  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatCurrency(value: number, currency: string): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}
