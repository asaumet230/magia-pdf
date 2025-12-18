'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ShoppingBag,
  Store,
  Globe,
  Package,
  Image as ImageIcon,
  DollarSign,
  Clock,
  RefreshCw,
  Eye,
  FileText,
  Settings,
  AlertCircle,
  CheckCircle,
  Loader2,
  XCircle,
} from 'lucide-react';
import { LucideIcon } from 'lucide-react';

export interface SourceSummary {
  source: {
    type: 'shopify' | 'woocommerce' | 'csv' | 'none';
    name: string;
    url?: string;
    logo?: string;
    status: 'connected' | 'disconnected' | 'syncing' | 'error';
  };
  stats?: {
    totalProducts: number;
    productsWithImages: number;
    productsWithoutImages: number;
    totalValue?: number;
    categories?: number;
    inStock?: number;
  };
  catalog?: {
    name: string;
    lastSync: Date | string;
  };
  syncProgress?: {
    current: number;
    total: number;
    percentage: number;
  };
  error?: {
    message: string;
    code: string;
  };
}

export interface SourceSummaryCardProps {
  summary: SourceSummary;
  onViewProducts: () => void;
  onGeneratePDF: () => void;
  onSync: () => void;
  onEditCatalogName?: (name: string) => void;
  onVisitStore?: () => void;
  onFixConnection?: () => void;
  className?: string;
}

export function SourceSummaryCard({
  summary,
  onViewProducts,
  onGeneratePDF,
  onSync,
  onVisitStore,
  onFixConnection,
  className = '',
}: SourceSummaryCardProps) {
  const { source, stats, catalog, syncProgress, error } = summary;

  // Estado: Sin conexión
  if (source.status === 'disconnected' || source.type === 'none') {
    return (
      <div className={`bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center ${className}`}>
        <Package className="mx-auto text-slate-400 mb-4" size={48} />
        <h3 className="text-lg font-semibold text-slate-700 mb-2">
          Sin fuente conectada
        </h3>
        <p className="text-slate-600 mb-4">
          Conecta una fuente de productos para comenzar
        </p>
        <p className="text-sm text-slate-500">
          ↑ Selecciona una fuente arriba
        </p>
      </div>
    );
  }

  // Estado: Sincronizando
  if (source.status === 'syncing' && syncProgress) {
    return (
      <div className={`bg-white rounded-2xl shadow-lg border border-slate-200 p-6 ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {getSourceIcon(source.type)}
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Sincronizando productos...
              </h3>
              <p className="text-sm text-slate-600">{source.name}</p>
            </div>
          </div>
          <Badge className="bg-amber-100 text-amber-700 border-amber-200">
            <Loader2 className="mr-1 animate-spin" size={14} />
            En proceso
          </Badge>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="w-full bg-slate-200 rounded-full h-2 mb-2">
            <div
              className="bg-sky-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${syncProgress.percentage}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">
              Obtenidos: {syncProgress.current} de ~{syncProgress.total} productos
            </span>
            <span className="font-semibold text-sky-600">
              {syncProgress.percentage}%
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          Tiempo estimado: 15 segundos
        </p>
      </div>
    );
  }

  // Estado: Error
  if (source.status === 'error' && error) {
    return (
      <div className={`bg-white rounded-2xl shadow-lg border border-red-200 p-6 ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {getSourceIcon(source.type)}
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Error de conexión
              </h3>
              <p className="text-sm text-slate-600">{source.name}</p>
            </div>
          </div>
          <Badge className="bg-red-100 text-red-700 border-red-200">
            <XCircle className="mr-1" size={14} />
            Error
          </Badge>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <div className="flex gap-2">
            <AlertCircle className="text-red-500 shrink-0" size={20} />
            <div>
              <p className="font-medium text-red-900 mb-1">
                No se pudieron obtener productos
              </p>
              <p className="text-sm text-red-700">{error.message}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onFixConnection}
            className="flex-1"
          >
            <Settings className="mr-2" size={16} />
            Verificar credenciales
          </Button>
          <Button onClick={onSync} className="flex-1">
            <RefreshCw className="mr-2" size={16} />
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  // Estado: Conectado con datos
  if (source.status === 'connected' && stats) {
    return (
      <div className={`bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden ${className}`}>
        {/* Header */}
        <div className="bg-linear-to-r from-sky-50 to-blue-50 p-6 border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {getSourceIcon(source.type)}
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {getSourceLabel(source.type)} Store
                </h3>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Globe size={14} />
                  <span>{source.url || source.name}</span>
                  {source.url && onVisitStore && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onVisitStore}
                      className="h-6 px-2 text-xs"
                    >
                      Visitar
                    </Button>
                  )}
                </div>
              </div>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
              <CheckCircle className="mr-1" size={14} />
              Conectado
            </Badge>
          </div>
        </div>

        {/* Stats */}
        <div className="p-6">
          <h4 className="text-sm font-semibold text-slate-700 mb-4">
            Estadísticas
          </h4>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <StatCard
              icon={Package}
              label="productos"
              value={stats.totalProducts}
              color="sky"
            />
            <StatCard
              icon={ImageIcon}
              label="con imagen"
              value={stats.productsWithImages}
              color="emerald"
            />
            {stats.totalValue !== undefined && (
              <StatCard
                icon={DollarSign}
                label="valor total"
                value={`$${formatNumber(stats.totalValue)}`}
                color="violet"
              />
            )}
            {stats.categories !== undefined && (
              <StatCard
                icon={Package}
                label="categorías"
                value={stats.categories}
                color="amber"
              />
            )}
            {stats.inStock !== undefined && (
              <StatCard
                icon={Package}
                label="en stock"
                value={stats.inStock}
                color="emerald"
              />
            )}
          </div>

          {/* Catalog Info */}
          {catalog && (
            <div className="bg-slate-50 rounded-lg p-4 mb-6 border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <FileText className="text-slate-500" size={16} />
                  <span className="font-medium text-slate-700">
                    Catálogo: "{catalog.name}"
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Clock size={14} />
                <span>
                  Última sync: {formatLastSync(catalog.lastSync)}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onSync}
                  className="h-6 px-2 ml-auto"
                >
                  <RefreshCw size={12} className="mr-1" />
                  Sync ahora
                </Button>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onViewProducts}
              className="flex-1"
            >
              <Eye className="mr-2" size={16} />
              Ver todos los productos
            </Button>
            <Button onClick={onGeneratePDF} className="flex-1">
              <FileText className="mr-2" size={16} />
              Generar PDF
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// ========== HELPER COMPONENTS ==========

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
  color: 'sky' | 'emerald' | 'violet' | 'amber';
}

function StatCard({ icon: Icon, label, value, color }: StatCardProps) {
  const colorClasses = {
    sky: 'bg-sky-50 text-sky-700 border-sky-200',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    violet: 'bg-violet-50 text-violet-700 border-violet-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <div
      className={`border rounded-lg p-3 text-center ${colorClasses[color]}`}
    >
      <Icon className="mx-auto mb-2" size={20} />
      <div className="text-2xl font-bold mb-1">{value}</div>
      <div className="text-xs font-medium">{label}</div>
    </div>
  );
}

// ========== HELPER FUNCTIONS ==========

function getSourceIcon(type: string) {
  switch (type) {
    case 'shopify':
      return <ShoppingBag className="text-emerald-600" size={28} />;
    case 'woocommerce':
      return <Store className="text-violet-600" size={28} />;
    default:
      return <Package className="text-slate-600" size={28} />;
  }
}

function getSourceLabel(type: string) {
  switch (type) {
    case 'shopify':
      return 'Shopify';
    case 'woocommerce':
      return 'WooCommerce';
    default:
      return 'Store';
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
  if (diffInMins < 60) return `Hace ${diffInMins} minuto${diffInMins > 1 ? 's' : ''}`;
  if (diffInHours < 24) return `Hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
  if (diffInDays < 7) return `Hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`;

  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}
