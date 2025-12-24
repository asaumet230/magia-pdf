'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, PlayCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

import {
  syncCatalog,
  CatalogSyncResult,
  getCatalogSyncStatus,
} from '@/app/actions/sync-catalog';
import { getCredentials } from '@/app/actions/credentials-actions';
import { getAllCatalogs, CatalogSummary } from '@/app/actions/catalog-management';
import { logout } from '@/app/actions/auth-actions';

import {
  UserCredentials,
  buildSourceOptions,
  hasShopifyCredentials,
  hasWooCommerceCredentials,
} from '@/helpers';

import { Button } from '@/components/ui';
import { EmptyState, ErrorState, LoadingState } from '@/components/shared';
import { HomeHeader, RecentCatalogsSection, SuccessHeader } from '@/components/home';
import { ProductGrid } from '@/components/products';
import { SourceSelector } from '@/components/catalog';

type ViewState = 'idle' | 'loading' | 'success' | 'error';
type SourceType = 'shopify' | 'woocommerce' | 'csv-images' | 'csv-ai' | null;

export default function Home() {
  const router = useRouter();
  const [viewState, setViewState] = useState<ViewState>('idle');
  const [selectedSource, setSelectedSource] = useState<SourceType>(null);
  const [result, setResult] = useState<CatalogSyncResult | null>(null);
  const [, startTransition] = useTransition();
  const [credentials, setCredentials] = useState<UserCredentials | null>(null);
  const [recentCatalogs, setRecentCatalogs] = useState<CatalogSummary[]>([]);
  const [loadingCredentials, setLoadingCredentials] = useState(true);
  const [isFirstVisit, setIsFirstVisit] = useState(true);
  const [syncingSource, setSyncingSource] = useState<'shopify' | 'woocommerce' | null>(null);
  const [syncingProgress, setSyncingProgress] = useState<number | null>(null);
  const [displaySyncProgress, setDisplaySyncProgress] = useState<number | null>(null);
  const syncPollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const syncPopupShownRef = useRef(false);

  useEffect(() => {
    loadInitialData();
    watchActiveSync();

    return () => {
      if (syncPollingRef.current) {
        clearInterval(syncPollingRef.current);
      }
    };
  }, []);

  const loadInitialData = async () => {
    const [creds, catalogs] = await Promise.all([
      getCredentials(),
      getAllCatalogs({ includeArchived: false, limit: 5 }),
    ]);

    setCredentials(creds);
    setRecentCatalogs(catalogs);
    setIsFirstVisit(catalogs.length === 0);
    setLoadingCredentials(false);
  };

  const watchActiveSync = async () => {
    const raw = localStorage.getItem('activeCatalogSyncJob');
    if (!raw) return;

    let activeJob: { jobId: string; platform?: 'shopify' | 'woocommerce' } | null = null;
    try {
      activeJob = JSON.parse(raw);
    } catch {
      localStorage.removeItem('activeCatalogSyncJob');
      return;
    }

    if (!activeJob?.jobId) return;

    setSyncingSource(activeJob.platform || null);

    const poll = async () => {
      const status = await getCatalogSyncStatus(activeJob!.jobId);
      if (!status) {
        localStorage.removeItem('activeCatalogSyncJob');
        setSyncingSource(null);
        setSyncingProgress(null);
        setDisplaySyncProgress(null);
        if (syncPollingRef.current) {
          clearInterval(syncPollingRef.current);
        }
        return;
      }

      setSyncingProgress(status.progress ?? 0);

      if (status.status === 'COMPLETED' && status.catalogId) {
        localStorage.removeItem('activeCatalogSyncJob');
        setSyncingSource(null);
        setSyncingProgress(null);
        setDisplaySyncProgress(null);
        if (syncPollingRef.current) {
          clearInterval(syncPollingRef.current);
          syncPollingRef.current = null;
        }
        if (syncPopupShownRef.current) {
          return;
        }
        syncPopupShownRef.current = true;
        await Swal.fire({
          title: 'Trabajo finalizado',
          text: 'Tu catalogo ya esta listo. ¿Quieres abrirlo?',
          icon: 'success',
          showCancelButton: true,
          confirmButtonText: 'Ir a catalogo',
          cancelButtonText: 'Cerrar',
        }).then((result) => {
          if (result.isConfirmed) {
            router.push(`/catalog/${status.catalogId}`);
          }
        });
      }

      if (status.status === 'FAILED') {
        localStorage.removeItem('activeCatalogSyncJob');
        setSyncingSource(null);
        setSyncingProgress(null);
        setDisplaySyncProgress(null);
        if (syncPollingRef.current) {
          clearInterval(syncPollingRef.current);
          syncPollingRef.current = null;
        }
        if (syncPopupShownRef.current) {
          return;
        }
        syncPopupShownRef.current = true;
        await Swal.fire({
          title: 'Sincronizacion fallida',
          text: status.error || 'No se pudo sincronizar el catalogo.',
          icon: 'error',
          confirmButtonText: 'Entendido',
        });
      }
    };

    await poll();
    syncPollingRef.current = setInterval(poll, 2500);
  };

  useEffect(() => {
    if (!syncingSource) {
      setDisplaySyncProgress(null);
      return;
    }

    const interval = setInterval(() => {
      setDisplaySyncProgress((prev) => {
        const base = prev ?? syncingProgress ?? 0;
        if (syncingProgress !== null && syncingProgress > base) {
          return syncingProgress;
        }
        if (syncingProgress !== null && syncingProgress >= 100) {
          return 100;
        }
        if (base < 99) {
          return base + 1;
        }
        return base;
      });
    }, 600);

    return () => clearInterval(interval);
  }, [syncingSource, syncingProgress]);

  const wooCommerceConfigured = hasWooCommerceCredentials(credentials);
  const shopifyConfigured = hasShopifyCredentials(credentials);
  const sourceOptions = buildSourceOptions({
    hasShopifyConfig: shopifyConfigured,
    hasWooCommerceConfig: wooCommerceConfigured,
    syncingSource,
    syncingProgress: displaySyncProgress ?? syncingProgress,
  });

  const handleSourceSelect = (sourceId: string) => {
    setSelectedSource(sourceId as SourceType);

    if (sourceId === 'shopify') {
      router.push('/shopify-settings');
      return;
    }

    if (sourceId === 'woocommerce') {
      router.push('/woocommerce-settings');
      return;
    }

    if (sourceId === 'csv-images') {
      router.push('/create-from-csv-excel');
      return;
    }

    if (sourceId === 'csv-ai') {
      alert('Funcionalidad "CSV + IA" próximamente disponible');
    }
  };

  const handleQuickScrapeShopify = () => {
    if (!credentials?.shopifyShopDomain) return;

    const shopifyUrl = credentials.shopifyShopDomain.startsWith('http')
      ? credentials.shopifyShopDomain
      : `https://${credentials.shopifyShopDomain}`;

    setViewState('loading');

    startTransition(async () => {
      const syncResult = await syncCatalog({ url: shopifyUrl });
      setResult(syncResult);
      setViewState(syncResult.success ? 'success' : 'error');
    });
  };

  const handleQuickScrapeWooCommerce = () => {
    if (!credentials?.wooCommerceStoreUrl) return;

    setViewState('loading');

    startTransition(async () => {
      const syncResult = await syncCatalog({ url: credentials.wooCommerceStoreUrl! });
      setResult(syncResult);
      setViewState(syncResult.success ? 'success' : 'error');
    });
  };

  const handleReset = () => {
    setViewState('idle');
    setSelectedSource(null);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        <HomeHeader
          onNavigate={(path) => router.push(path)}
          onLogout={logout}
        />

        {/* Main Content */}
        {viewState === 'idle' && (
          <>
            {/* Source Selector */}
            <div className="bg-white/95 rounded-3xl shadow-lg p-8 md:p-12 border border-slate-200 mb-8">
              <SourceSelector
                title="Selecciona de dónde vienen tus productos"
                subtitle="Para empezar, selecciona la fuente desde donde deseas cargar tus productos."
                options={sourceOptions}
                onSelect={handleSourceSelect}
                selectedId={selectedSource || undefined}
              />

              {/* Help Section */}
              <div className="mt-8 pt-8 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-600">
                    💡 <strong>¿Primera vez?</strong> configura tus credenciales para extraer tus productos de forma más rápida, segura y confiable.
                  </p>
                </div>
              </div>
            </div>

            {/* Recent Catalogs (si existen) */}
            {!isFirstVisit && recentCatalogs.length > 0 && (
              <RecentCatalogsSection
                catalogs={recentCatalogs}
                onViewAll={() => router.push('/catalogs')}
              />
            )}

            {/* Empty State (primera visita) */}
            {isFirstVisit && !loadingCredentials && (
              <EmptyState
                illustration="catalog"
                title="Aún no tienes catálogos"
                description="Crea tu primer catálogo en menos de 5 minutos"
                steps={[
                  'Selecciona tu fuente de productos arriba',
                  'Conecta tu tienda o sube tus archivos',
                  'Genera y descarga tu PDF profesional',
                ]}
                primaryAction={{
                  label: 'Ver tutorial',
                  onClick: () => alert('Tutorial próximamente'),
                  icon: PlayCircle,
                  variant: 'outline',
                }}
              />
            )}
          </>
        )}

        {viewState === 'loading' && <LoadingState />}

        {viewState === 'error' && result && (
          <ErrorState
            message={result.error || 'Error desconocido'}
            onRetry={handleReset}
          />
        )}

        {viewState === 'success' && result && (
          <div>
            <SuccessHeader result={result} onReset={handleReset} />
            <ProductGrid products={result.products} />

            {/* CTA para generar catálogo */}
            <div className="mt-8 bg-linear-to-r from-sky-500 to-blue-600 rounded-2xl p-8 text-white text-center">
              <h3 className="text-2xl font-semibold mb-2">
                ¿Listo para generar tu catálogo?
              </h3>
              <p className="mb-6 text-sky-50">
                {result.totalFound} productos listos para exportar a PDF
              </p>
              <Button
                size="lg"
                onClick={() => router.push('/catalog')}
                className="bg-white text-sky-600 hover:bg-slate-50"
              >
                <FileText className="mr-2" size={20} />
                Generar Catálogo PDF
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
