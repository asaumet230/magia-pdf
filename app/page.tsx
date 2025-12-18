'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, PlayCircle } from 'lucide-react';

import { scrapeProducts } from '@/app/actions/scrape-products';
import { getCredentials } from '@/app/actions/credentials-actions';
import { getCatalogJobs } from '@/app/actions/catalog-actions';
import { logout } from '@/app/actions/auth-actions';
import { ScrapeResult } from '@/interfaces/product';

import {
  CatalogJob,
  UserCredentials,
  buildSourceOptions,
  hasShopifyCredentials,
  hasWooCommerceCredentials,
} from '@/helpers';

import { Button } from '@/components/ui';
import { EmptyState, ErrorState, LoadingState } from '@/components/shared';
import { HeroSection, HomeHeader, RecentCatalogsSection, SuccessHeader } from '@/components/home';
import { ProductGrid } from '@/components/products';
import { SourceSelector } from '@/components/catalog';

type ViewState = 'idle' | 'loading' | 'success' | 'error';
type SourceType = 'shopify' | 'woocommerce' | 'csv-images' | 'csv-ai' | null;

export default function Home() {
  const router = useRouter();
  const [viewState, setViewState] = useState<ViewState>('idle');
  const [selectedSource, setSelectedSource] = useState<SourceType>(null);
  const [result, setResult] = useState<ScrapeResult | null>(null);
  const [, startTransition] = useTransition();
  const [credentials, setCredentials] = useState<UserCredentials | null>(null);
  const [recentCatalogs, setRecentCatalogs] = useState<CatalogJob[]>([]);
  const [loadingCredentials, setLoadingCredentials] = useState(true);
  const [isFirstVisit, setIsFirstVisit] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    const [creds, jobs] = await Promise.all([
      getCredentials(),
      getCatalogJobs(),
    ]);

    setCredentials(creds);
    setRecentCatalogs(jobs.slice(0, 3)); // Solo los 3 más recientes
    setIsFirstVisit(jobs.length === 0);
    setLoadingCredentials(false);
  };

  const wooCommerceConfigured = hasWooCommerceCredentials(credentials);
  const shopifyConfigured = hasShopifyCredentials(credentials);
  const sourceOptions = buildSourceOptions({
    hasShopifyConfig: shopifyConfigured,
    hasWooCommerceConfig: wooCommerceConfigured,
  });

  const handleSourceSelect = (sourceId: string) => {
    setSelectedSource(sourceId as SourceType);

    // Si tiene credenciales guardadas, scrapear directamente
    if (sourceId === 'shopify' && shopifyConfigured) {
      handleQuickScrapeShopify();
    } else if (sourceId === 'woocommerce' && wooCommerceConfigured) {
      handleQuickScrapeWooCommerce();
    } else if (sourceId === 'csv-images' || sourceId === 'csv-ai') {
      // Redirigir a página específica (por implementar)
      alert(`Funcionalidad "${sourceId}" próximamente disponible`);
    } else {
      // No tiene credenciales, redirigir a settings
      router.push('/settings?setup=' + sourceId);
    }
  };

  const handleQuickScrapeShopify = () => {
    if (!credentials?.shopifyShopDomain) return;

    const shopifyUrl = credentials.shopifyShopDomain.startsWith('http')
      ? credentials.shopifyShopDomain
      : `https://${credentials.shopifyShopDomain}`;

    setViewState('loading');

    startTransition(async () => {
      const scrapeResult = await scrapeProducts(shopifyUrl);
      setResult(scrapeResult);
      setViewState(scrapeResult.success ? 'success' : 'error');
    });
  };

  const handleQuickScrapeWooCommerce = () => {
    if (!credentials?.wooCommerceStoreUrl) return;

    setViewState('loading');

    startTransition(async () => {
      const scrapeResult = await scrapeProducts(credentials.wooCommerceStoreUrl!);
      setResult(scrapeResult);
      setViewState(scrapeResult.success ? 'success' : 'error');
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
          hasCatalogs={recentCatalogs.length > 0}
        />

        {/* Main Content */}
        {viewState === 'idle' && (
          <>
            {/* Hero Section */}
            <HeroSection isFirstVisit={isFirstVisit} />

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
                    💡 <strong>¿Primera vez?</strong> Configura tus credenciales para
                    scraping más rápido y confiable.
                  </p>
                </div>
              </div>
            </div>

            {/* Recent Catalogs (si existen) */}
            {!isFirstVisit && recentCatalogs.length > 0 && (
              <RecentCatalogsSection
                catalogs={recentCatalogs}
                onViewAll={() => router.push('/my-catalogs')}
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
