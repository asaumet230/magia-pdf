'use client';

import { FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  CatalogJob,
  formatCatalogDate,
  getCatalogStatusColor,
  getCatalogStatusLabel,
} from '@/helpers';

interface RecentCatalogsSectionProps {
  catalogs: CatalogJob[];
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
          <h2 className="text-2xl font-semibold text-slate-900">
            Tus últimos catálogos
          </h2>
          <p className="text-slate-600">Continúa donde lo dejaste</p>
        </div>
        <Button variant="outline" size="sm" onClick={onViewAll}>
          Ver todos
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {catalogs.map((catalog) => (
          <CatalogCard key={catalog.id} catalog={catalog} />
        ))}
      </div>
    </div>
  );
}

interface CatalogCardProps {
  catalog: CatalogJob;
}

function CatalogCard({ catalog }: CatalogCardProps) {
  return (
    <div className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <FileText className="text-slate-400" size={24} />
        <Badge variant="outline" className={getCatalogStatusColor(catalog.status)}>
          {getCatalogStatusLabel(catalog.status)}
        </Badge>
      </div>

      <p className="text-sm text-slate-600 mb-3">
        {formatCatalogDate(catalog.createdAt)}
      </p>

      {catalog.status === 'COMPLETED' && catalog.fileUrl && (
        <Button size="sm" className="w-full" asChild>
          <a href={catalog.fileUrl} download>
            Descargar PDF
          </a>
        </Button>
      )}

      {catalog.status === 'PROCESSING' && (
        <Button size="sm" className="w-full" disabled>
          Procesando...
        </Button>
      )}

      {catalog.status === 'FAILED' && (
        <Button size="sm" variant="outline" className="w-full text-red-600">
          Ver error
        </Button>
      )}
    </div>
  );
}
