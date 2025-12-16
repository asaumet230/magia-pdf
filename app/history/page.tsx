'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatsCards } from '../components/history/StatsCards';
import { SessionsList } from '../components/history/SessionsList';
import { ProductsTable } from '../components/history/ProductsTable';
import { getStats } from '@/app/actions/database-actions';

type ViewMode = 'sessions' | 'products';

export default function HistoryPage() {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>('sessions');
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    const data = await getStats();
    setStats(data);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:140px_140px]" />
      <div className="relative z-10 container mx-auto px-4 py-10 max-w-7xl">
        {/* Header */}
        <div className="mb-8 rounded-3xl bg-white/90 border border-slate-200 shadow-[0_20px_80px_rgba(59,130,246,0.08)] p-6 sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
                <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                Historial y catálogos en un vistazo
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 leading-tight">
                  Todo lo que has scrapeado, organizado.
                </h1>
                <p className="mt-2 text-slate-600 text-base">
                  Revisa sesiones, productos guardados en base de datos y genera PDFs listos para compartir.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm text-slate-600">
                <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-3 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Protegido
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 text-slate-800 px-3 py-1 border border-sky-100">
                  Shopify & WooCommerce
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 text-slate-800 px-3 py-1 border border-emerald-100">
                  Historial y PDF
                </span>
              </div>
            </div>
            <div className="flex w-full md:w-auto justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => router.push('/')}
                className="gap-2 border-slate-200 text-slate-800 hover:bg-slate-100"
              >
                <ArrowLeft size={16} />
                Volver
              </Button>
              <Button
                onClick={() => router.push('/catalog')}
                className="gap-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white"
              >
                Generar PDF
              </Button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <StatsCards stats={stats} loading={loading} />

        {/* View Mode Tabs */}
        <div className="bg-white/95 rounded-3xl shadow-[0_16px_60px_rgba(59,130,246,0.06)] p-6 mb-6 border border-slate-200">
          <div className="flex gap-4 border-b border-slate-200 pb-4 mb-6">
            <button
              onClick={() => setViewMode('sessions')}
              className={`pb-2 px-4 font-semibold transition-colors ${
                viewMode === 'sessions'
                  ? 'border-b-2 border-sky-500 text-sky-700'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Sesiones de Scraping
            </button>
            <button
              onClick={() => setViewMode('products')}
              className={`pb-2 px-4 font-semibold transition-colors ${
                viewMode === 'products'
                  ? 'border-b-2 border-sky-500 text-sky-700'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Todos los Productos
            </button>
          </div>

          {viewMode === 'sessions' ? (
            <SessionsList />
          ) : (
            <ProductsTable />
          )}
        </div>
      </div>
    </div>
  );
}
