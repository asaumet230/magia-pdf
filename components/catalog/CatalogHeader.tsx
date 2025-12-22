'use client';

import Image from 'next/image';
import { ArrowLeft, Download, Loader2, ShoppingBag, Store, FileSpreadsheet, Package, FolderTree, Images, DollarSign, Clock, Home } from 'lucide-react';
import { Button } from '@/components/ui';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { StatItem } from './StatItem';

interface CatalogHeaderProps {
  catalogName: string;
  platform: 'shopify' | 'woocommerce' | 'csv';
  lastSync?: Date | string;
  totalProducts: number;
  filteredProducts: number;
  totalCategories?: number;
  totalImages?: number;
  totalValue?: number;
  currency?: string;
  onGeneratePDF: () => void;
  onBack: () => void;
  onBackHome: () => void;
  isGenerating?: boolean;
  className?: string;
}

export function CatalogHeader({
  catalogName,
  platform,
  lastSync,
  totalProducts,
  filteredProducts,
  totalCategories = 0,
  totalImages = 0,
  totalValue,
  currency = 'USD',
  onGeneratePDF,
  onBack,
  onBackHome,
  isGenerating = false,
  className,
}: CatalogHeaderProps) {
  const platformConfig = getPlatformConfig(platform);
  const lastSyncText = lastSync ? formatLastSync(lastSync) : null;
  const formattedValue = totalValue ? formatCurrency(totalValue, currency) : null;

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Card Container */}
      <div className="rounded-3xl border border-slate-200 bg-white/95 shadow-[0_22px_60px_rgba(15,23,42,0.14)] overflow-hidden">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-slate-50 to-slate-100/50 px-6 md:px-8 py-6 border-b border-slate-200">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-col gap-3 flex-1">
              {/* Platform Badge + Title */}
              <div className="flex items-center gap-3 flex-wrap">
                {platformConfig.logoSrc ? (
                  <div className="relative w-10 h-10 flex-shrink-0">
                    <Image
                      src={platformConfig.logoSrc}
                      alt={platformConfig.label}
                      fill
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <Badge
                    className={cn(
                      'px-3 py-1.5 text-sm font-medium flex items-center gap-2',
                      platformConfig.badgeClass
                    )}
                  >
                    <platformConfig.icon size={16} />
                    {platformConfig.label}
                  </Badge>
                )}
                <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
                  {catalogName}
                </h1>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <Button
                onClick={onBack}
                className="gap-2 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200"
              >
                <ArrowLeft size={18} />
                Volver a catálogos
              </Button>
              <Button
                onClick={onBackHome}
                className="gap-2 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200"
              >
                <Home size={18} />
                Volver a inicio
              </Button>
              <Button
                onClick={onGeneratePDF}
                disabled={isGenerating}
                className="gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg shadow-emerald-200/80 font-semibold"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Generando PDF...
                  </>
                ) : (
                  <>
                    <Download size={20} />
                    Generar PDF
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="px-6 md:px-8 py-6">
          <div className="grid grid-cols-3 gap-8 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center">
                <Package className="w-6 h-6 text-sky-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{totalProducts}</div>
                <div className="text-base font-bold text-slate-700">productos</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center">
                <FolderTree className="w-6 h-6 text-violet-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{totalCategories}</div>
                <div className="text-base font-bold text-slate-700">categorías</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <Images className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900">{totalImages}</div>
                <div className="text-base font-bold text-slate-700">imágenes</div>
              </div>
            </div>
          </div>

          {/* Last Sync */}
          {lastSyncText && (
            <div className="flex items-center gap-2 text-sm text-slate-600 pt-4 border-t border-slate-200">
              <Clock size={16} className="text-slate-400" />
              <span>Última sincronización: {lastSyncText}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper functions
function getPlatformConfig(platform: string) {
  switch (platform) {
    case 'shopify':
      return {
        icon: ShoppingBag,
        label: 'Shopify',
        logoSrc: '/images/Shopify.webp',
        badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      };
    case 'woocommerce':
      return {
        icon: Store,
        label: 'WooCommerce',
        logoSrc: '/images/Woocommerce.webp',
        badgeClass: 'bg-violet-100 text-violet-700 border-violet-200',
      };
    case 'csv':
      return {
        icon: FileSpreadsheet,
        label: 'CSV / Excel',
        logoSrc: '/images/Excel.webp',
        badgeClass: 'bg-sky-100 text-sky-700 border-sky-200',
      };
    default:
      return {
        icon: FileSpreadsheet,
        label: 'Desconocido',
        logoSrc: null,
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
      };
  }
}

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
