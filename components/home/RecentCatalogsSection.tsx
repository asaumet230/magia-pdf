'use client';

import Image from 'next/image';
import { Boxes, ExternalLink, Image as ImageIcon, Layers, Library } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CatalogSummary } from '@/app/actions/catalog-management';
import { cn } from '@/lib/utils';

interface RecentCatalogsSectionProps {
  catalogs: CatalogSummary[];
  onViewAll: () => void;
}

export function RecentCatalogsSection({
  catalogs,
  onViewAll,
}: RecentCatalogsSectionProps) {
  return (
    <div className="bg-white/95 rounded-3xl shadow-lg p-6 md:p-8 border border-slate-200 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-semibold text-slate-900">
            Tus últimos catálogos
          </h2>
          <p className="text-slate-600">Estos son tus últimos 5 catálogos</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onViewAll}
          className="gap-2 border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
        >
          <Library size={16} />
          Ver todos
        </Button>
      </div>

      <div className="space-y-3">
        {catalogs.map((catalog) => (
          <CatalogRow key={catalog.id} catalog={catalog} />
        ))}
      </div>
    </div>
  );
}

interface CatalogRowProps {
  catalog: CatalogSummary;
}

function CatalogRow({ catalog }: CatalogRowProps) {
  const statusConfig = getStatusConfig(catalog.status);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm shadow-slate-200/60">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <PlatformLogo platform={catalog.platform} />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', statusConfig.className)}>
                {statusConfig.label}
              </span>
              <span className="text-xs text-slate-500">{formatDate(catalog.lastSync)}</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900">{catalog.catalogName}</h3>
            <p className="text-sm text-slate-600">Web: {catalog.url}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <StatPill icon={Boxes} label="Productos" value={catalog.totalProducts} />
          <StatPill icon={ImageIcon} label="Imágenes" value={catalog.totalImages} />
          <StatPill icon={Layers} label="Categorías" value={catalog.totalCategories} />
        </div>

        <Button
          asChild
          size="sm"
          variant="outline"
          className="gap-2 border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 cursor-pointer"
        >
          <a href={`/catalog/${catalog.id}`}>
            <ExternalLink size={14} />
            Ver catálogo
          </a>
        </Button>
      </div>
    </div>
  );
}

function formatDate(date: Date | string) {
  const value = typeof date === 'string' ? new Date(date) : date;
  return value.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getStatusConfig(status: CatalogSummary['status']) {
  switch (status) {
    case 'connected':
      return { label: 'Conectado', className: 'bg-emerald-100 text-emerald-700' };
    case 'active':
      return { label: 'Activo', className: 'bg-sky-100 text-sky-700' };
    case 'error':
      return { label: 'Error', className: 'bg-red-100 text-red-700' };
    default:
      return { label: status, className: 'bg-slate-100 text-slate-700' };
  }
}

interface StatPillProps {
  icon: typeof Boxes;
  label: string;
  value: number;
}

function StatPill({ icon: Icon, label, value }: StatPillProps) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
      <Icon size={14} className="text-slate-400" />
      <span>{value}</span>
      <span className="text-slate-400">{label}</span>
    </div>
  );
}

function PlatformLogo({ platform }: { platform: CatalogSummary['platform'] }) {
  const config = getPlatformLogo(platform);
  if (!config) {
    return (
      <div className="h-10 w-10 rounded-xl border border-slate-200 bg-slate-50" />
    );
  }

  return (
    <div className="relative h-10 w-10 rounded-xl border border-slate-200 bg-white p-1 shadow-sm shadow-slate-200/60">
      <Image src={config.src} alt={config.label} fill className="object-contain p-1" />
    </div>
  );
}

function getPlatformLogo(platform: CatalogSummary['platform']) {
  switch (platform) {
    case 'shopify':
      return { src: '/images/Shopify.webp', label: 'Shopify' };
    case 'woocommerce':
      return { src: '/images/Woocommerce.webp', label: 'WooCommerce' };
    case 'csv':
      return { src: '/images/Excel.webp', label: 'CSV / Excel' };
    default:
      return null;
  }
}
