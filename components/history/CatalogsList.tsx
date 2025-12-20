'use client';

import { useState, useEffect } from 'react';
import { ExternalLink, Trash2, Calendar, Package } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { getCatalogs, deleteCatalog } from '@/app/actions/database-actions';
import { Pagination } from '@/components/shared';

export function CatalogsList() {
  const [catalogs, setCatalogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    loadCatalogs(currentPage);
  }, [currentPage]);

  const loadCatalogs = async (page: number) => {
    setLoading(true);
    const data = await getCatalogs(page);
    setCatalogs(data.catalogs);
    setTotalPages(data.totalPages);
    setLoading(false);
  };

  const handleDelete = async (catalogId: string) => {
    if (!confirm('¿Estás seguro de eliminar este catálogo y todos sus productos?')) {
      return;
    }

    const result = await deleteCatalog(catalogId);
    if (result.success) {
      loadCatalogs(currentPage);
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (catalogs.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-4">
      {catalogs.map((catalog) => (
        <CatalogCard key={catalog.id} catalog={catalog} onDelete={handleDelete} />
      ))}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
}

function CatalogCard({ catalog, onDelete }: any) {
  return (
    <div className="border border-slate-200 rounded-2xl p-5 hover:shadow-[0_12px_50px_rgba(59,130,246,0.08)] transition-shadow bg-white/95">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <a
              href={catalog.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-semibold text-slate-900 hover:underline flex items-center gap-1"
            >
              {catalog.url}
              <ExternalLink size={14} />
            </a>
          </div>

          <div className="flex flex-wrap gap-2 mb-2">
            <Badge variant="outline" className="capitalize border-slate-200 text-slate-700">
              {catalog.platform}
            </Badge>
            <Badge
              variant={catalog.status === 'success' ? 'default' : 'destructive'}
              className={catalog.status === 'success' ? 'bg-emerald-100 text-emerald-800' : ''}
            >
              {catalog.status}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-slate-600">
            <div className="flex items-center gap-1">
              <Package size={14} />
              {catalog.totalFound} productos
            </div>
            <div className="flex items-center gap-1">
              <Calendar size={14} />
              {new Date(catalog.createdAt).toLocaleString('es-ES')}
            </div>
          </div>

          {catalog.errorMessage && (
            <p className="text-sm text-rose-600 mt-2">{catalog.errorMessage}</p>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(catalog.id)}
          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
        >
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="border border-slate-200 rounded-2xl p-5 animate-pulse bg-white/80">
          <div className="h-6 bg-slate-200 rounded w-2/3 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <Package className="w-16 h-16 mx-auto text-slate-300 mb-4" />
      <h3 className="text-lg font-semibold text-slate-800 mb-2">
        No hay catálogos guardados
      </h3>
      <p className="text-slate-600">
        Scrapea una tienda para ver tus catálogos aquí
      </p>
    </div>
  );
}
