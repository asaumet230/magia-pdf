'use client';

import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StatItem } from './StatItem';
import {
  ShoppingBag,
  Store,
  FileSpreadsheet,
  Globe,
  Package,
  Image as ImageIcon,
  Clock,
  RefreshCw,
  Eye,
  FileText,
  MoreVertical,
  CheckCircle,
  XCircle,
  Folder,
  FolderTree,
  Images,
  Trash2,
  ExternalLink,
} from 'lucide-react';

export interface CatalogSource {
  id: string;
  catalogName: string;
  platform: 'shopify' | 'woocommerce' | 'csv';
  url: string;
  status: 'connected' | 'error' | 'active';
  totalProducts: number;
  totalImages: number;
  totalCategories: number;
  lastSync: Date | string;
  isActive: boolean;
}

export interface CatalogSourceCardProps {
  catalog: CatalogSource;
  onViewProducts?: (catalogId: string) => void;
  onGeneratePDF: (catalogId: string) => void;
  onSync: (catalogId: string) => void;
  onVisitStore?: (url: string) => void;
  onMore?: (catalogId: string) => void;
  onDelete?: (catalogId: string) => void;
  className?: string;
}

export function CatalogSourceCard({
  catalog,
  onViewProducts,
  onGeneratePDF,
  onSync,
  onVisitStore,
  onMore,
  onDelete,
  className = '',
}: CatalogSourceCardProps) {
  const platformIcon = getPlatformIcon(catalog.platform);
  const platformLabel = getPlatformLabel(catalog.platform);
  const statusBadge = getStatusBadge(catalog.status, catalog.platform);

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-50 to-slate-100/50 px-6 py-4 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {platformIcon}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  {catalog.catalogName}
                </h3>
                <Badge className={getPlatformBadgeClass(catalog.platform)}>
                  {platformLabel}
                </Badge>
              </div>
              {catalog.platform !== 'csv' && (
                <div className="flex items-center gap-2 mt-1">
                  <Globe size={14} className="text-slate-400" />
                  <span className="text-sm text-slate-600">{catalog.url}</span>
                  {onVisitStore && (
                    <button
                      onClick={() => onVisitStore(catalog.url)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-sky-600 hover:text-sky-700 hover:bg-sky-50 rounded-md transition-colors"
                    >
                      Visitar
                      <ExternalLink size={12} />
                    </button>
                  )}
                </div>
              )}
              {catalog.platform === 'csv' && (
                <div className="flex items-center gap-2 mt-1">
                  <Folder size={14} className="text-slate-400" />
                  <span className="text-sm text-slate-600">{catalog.url}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {statusBadge}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 py-4 border-b border-slate-200">
        <div className="grid grid-cols-3 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
              <Package className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">{catalog.totalProducts}</div>
              <div className="text-sm font-medium text-slate-600">productos</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <Images className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">{catalog.totalImages}</div>
              <div className="text-sm font-medium text-slate-600">imágenes</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
              <FolderTree className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <div className="text-xl font-bold text-slate-900">{catalog.totalCategories}</div>
              <div className="text-sm font-medium text-slate-600">categorías</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 text-sm text-slate-600">
          <Clock size={14} className="text-slate-400" />
          <span>Última sync: {formatLastSync(catalog.lastSync)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 py-4 flex items-center gap-3">
        {/* Ver catálogo - Always shown */}
        <Button
          onClick={() => onViewProducts?.(catalog.id)}
          className="flex-1 gap-2 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200"
        >
          <Eye size={18} />
          Ver catálogo
        </Button>

        {/* Generar PDF - Only for Shopify and WooCommerce */}
        {(catalog.platform === 'shopify' || catalog.platform === 'woocommerce') && (
          <Button
            onClick={() => onGeneratePDF(catalog.id)}
            className="flex-1 gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
          >
            <FileText size={18} />
            Generar PDF
          </Button>
        )}

        {/* Eliminar - Always shown */}
        {onDelete && (
          <Button
            onClick={() => onDelete(catalog.id)}
            className="flex-1 gap-2 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
          >
            <Trash2 size={18} />
            Eliminar
          </Button>
        )}
      </div>
    </div>
  );
}

// ========== HELPER FUNCTIONS ==========

function getPlatformIcon(platform: string) {
  const getPlatformLogoSrc = (platform: string): string | null => {
    switch (platform) {
      case 'shopify':
        return '/images/Shopify.webp';
      case 'woocommerce':
        return '/images/Woocommerce.webp';
      case 'csv':
        return '/images/Excel.webp';
      default:
        return null;
    }
  };

  const logoSrc = getPlatformLogoSrc(platform);

  if (logoSrc) {
    return (
      <div className="relative w-10 h-10 flex-shrink-0">
        <Image
          src={logoSrc}
          alt={platform}
          fill
          className="object-contain"
        />
      </div>
    );
  }

  // Fallback to icon if no logo
  switch (platform) {
    case 'shopify':
      return <ShoppingBag className="text-emerald-600" size={28} />;
    case 'woocommerce':
      return <Store className="text-violet-600" size={28} />;
    case 'csv':
      return <FileSpreadsheet className="text-sky-600" size={28} />;
    default:
      return <Package className="text-slate-600" size={28} />;
  }
}

function getPlatformLabel(platform: string): string {
  switch (platform) {
    case 'shopify':
      return 'Shopify';
    case 'woocommerce':
      return 'WooCommerce';
    case 'csv':
      return 'CSV / Excel';
    default:
      return 'Desconocido';
  }
}

function getPlatformBadgeClass(platform: string): string {
  switch (platform) {
    case 'shopify':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'woocommerce':
      return 'bg-violet-100 text-violet-700 border-violet-200';
    case 'csv':
      return 'bg-sky-100 text-sky-700 border-sky-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

function getStatusBadge(status: string, platform: string) {
  // Solo mostrar badge para Shopify y WooCommerce
  if (platform !== 'shopify' && platform !== 'woocommerce') {
    return null;
  }

  switch (status) {
    case 'connected':
      return (
        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
          <CheckCircle className="mr-1" size={14} />
          Conectado
        </Badge>
      );
    case 'error':
      return (
        <Badge className="bg-red-100 text-red-700 border-red-200">
          <XCircle className="mr-1" size={14} />
          Error
        </Badge>
      );
    default:
      return (
        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
          <CheckCircle className="mr-1" size={14} />
          Conectado
        </Badge>
      );
  }
}

function formatLastSync(lastSync: Date | string): string {
  const date = typeof lastSync === 'string' ? new Date(lastSync) : lastSync;
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInMins = Math.floor(diffInMs / 60000);
  const diffInHours = Math.floor(diffInMs / 3600000);
  const diffInDays = Math.floor(diffInMs / 86400000);

  if (diffInMins < 1) return 'Justo ahora';
  if (diffInMins < 60)
    return `Hace ${diffInMins} minuto${diffInMins > 1 ? 's' : ''}`;
  if (diffInHours < 24)
    return `Hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
  if (diffInDays < 7)
    return `Hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`;

  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
