'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  className?: string;
}

export function CatalogSourceCard({
  catalog,
  onViewProducts,
  onGeneratePDF,
  onSync,
  onVisitStore,
  onMore,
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
      <div className="bg-linear-to-r from-slate-50 to-slate-100/50 px-6 py-4 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {platformIcon}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  {catalog.catalogName}
                </h3>
                <span className="text-slate-400">-</span>
                <span className="text-sm text-slate-600">{platformLabel}</span>
              </div>
              {catalog.platform !== 'csv' && (
                <div className="flex items-center gap-2 mt-1">
                  <Globe size={14} className="text-slate-400" />
                  <span className="text-sm text-slate-600">{catalog.url}</span>
                  {onVisitStore && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onVisitStore(catalog.url)}
                      className="h-6 px-2 text-xs text-sky-600 hover:text-sky-700 hover:bg-sky-50"
                    >
                      Visitar
                    </Button>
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
        <div className="flex items-center gap-6 flex-wrap">
          <StatItem
            icon={Package}
            value={catalog.totalProducts}
            label="productos"
          />
          <StatItem
            icon={ImageIcon}
            value={catalog.totalImages}
            label="imágenes"
          />
          <StatItem
            icon={Package}
            value={catalog.totalCategories}
            label="categorías"
          />
        </div>

        <div className="flex items-center gap-4 mt-4 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <FileText size={14} className="text-slate-400" />
            <span>Catálogo: &quot;{catalog.catalogName}&quot;</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-slate-400" />
            <span>Última sync: {formatLastSync(catalog.lastSync)}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSync(catalog.id)}
            className="h-7 px-2 text-xs ml-auto"
          >
            <RefreshCw size={12} className="mr-1" />
            Sync ahora
          </Button>
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 py-4 flex items-center gap-3">
        {onViewProducts && (
          <Button
            variant="outline"
            onClick={() => onViewProducts(catalog.id)}
            className="flex-1"
          >
            <Eye className="mr-2" size={16} />
            Ver productos
          </Button>
        )}
        <Button
          onClick={() => onGeneratePDF(catalog.id)}
          className="flex-1 bg-slate-900 text-white hover:bg-slate-800"
        >
          <FileText className="mr-2" size={16} />
          Generar PDF
        </Button>
        {onMore && (
          <Button
            variant="outline"
            size="icon"
            onClick={() => onMore(catalog.id)}
          >
            <MoreVertical size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}

// ========== HELPER COMPONENTS ==========

interface StatItemProps {
  icon: React.ElementType;
  value: number;
  label: string;
}

function StatItem({ icon: Icon, value, label }: StatItemProps) {
  return (
    <div className="flex items-center gap-2">
      <Icon size={16} className="text-slate-400" />
      <span className="font-semibold text-slate-900">{value}</span>
      <span className="text-sm text-slate-600">{label}</span>
    </div>
  );
}

// ========== HELPER FUNCTIONS ==========

function getPlatformIcon(platform: string) {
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

function getStatusBadge(status: string, platform: string) {
  if (platform === 'csv') {
    return (
      <Badge className="bg-sky-100 text-sky-700 border-sky-200">
        <FileSpreadsheet className="mr-1" size={14} />
        Archivo
      </Badge>
    );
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
        <Badge className="bg-slate-100 text-slate-700 border-slate-200">
          Activo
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
