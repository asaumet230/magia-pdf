'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Store,
  FileSpreadsheet,
  Sparkles,
  Globe,
  History,
  FileText,
  LogOut,
  Settings,
  Rocket,
  PlayCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SourceSelector, SourceOption } from '@/app/components/SourceSelector';
import { EmptyState } from '@/app/components/EmptyState';
import { ProductGrid } from '@/app/components/ProductGrid';
import { LoadingState } from '@/app/components/LoadingState';
import { ErrorState } from '@/app/components/ErrorState';
import { scrapeProducts } from '@/app/actions/scrape-products';
import { getCredentials } from '@/app/actions/credentials-actions';
import { getCatalogJobs } from '@/app/actions/catalog-actions';
import { logout } from '@/app/actions/auth-actions';
import { ScrapeResult } from '@/app/types/product';
import { Badge } from '@/components/ui/badge';

type ViewState = 'idle' | 'source-selection' | 'loading' | 'success' | 'error';
type SourceType = 'shopify' | 'woocommerce' | 'csv-images' | 'csv-ai' | null;

interface UserCredentials {
  wooCommerceConsumerKey: string | null;
  wooCommerceConsumerSecret: string | null;
  wooCommerceStoreUrl: string | null;
  shopifyAccessToken: string | null;
  shopifyShopDomain: string | null;
}

interface CatalogJob {
  id: string;
  status: string;
  fileUrl: string | null;
  createdAt: Date;
}

export default function Home() {
  const router = useRouter();
  const [viewState, setViewState] = useState<ViewState>('idle');
  const [selectedSource, setSelectedSource] = useState<SourceType>(null);
  const [result, setResult] = useState<ScrapeResult | null>(null);
  const [isPending, startTransition] = useTransition();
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

  const hasWooCommerceConfig = !!(
    credentials?.wooCommerceConsumerKey &&
    credentials?.wooCommerceConsumerSecret &&
    credentials?.wooCommerceStoreUrl
  );

  const hasShopifyConfig = !!(
    credentials?.shopifyAccessToken &&
    credentials?.shopifyShopDomain
  );

  const handleSourceSelect = (sourceId: string) => {
    setSelectedSource(sourceId as SourceType);

    // Si tiene credenciales guardadas, scrapear directamente
    if (sourceId === 'shopify' && hasShopifyConfig) {
      handleQuickScrapeShopify();
    } else if (sourceId === 'woocommerce' && hasWooCommerceConfig) {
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

  const sourceOptions: SourceOption[] = [
    {
      id: 'shopify',
      label: 'Shopify',
      icon: ShoppingBag,
      imagePath: '/images/Shopify.webp',
      badge: hasShopifyConfig ? undefined : 'Más popular',
      description: hasShopifyConfig
        ? 'Conectado - Click para scrapear'
        : 'Conecta tu tienda en 2 minutos',
      setupTime: '2 min',
      difficulty: 'easy',
      disabled: false,
    },
    {
      id: 'woocommerce',
      label: 'WooCommerce',
      icon: Store,
      imagePath: '/images/Woocommerce.webp',
      description: hasWooCommerceConfig
        ? 'Conectado - Click para scrapear'
        : 'Para tiendas WordPress',
      setupTime: '3 min',
      difficulty: 'easy',
      disabled: false,
    },
    {
      id: 'csv-images',
      label: 'CSV + Imágenes',
      icon: FileSpreadsheet,
      imagePath: '/images/Excel.webp',
      description: 'Sube tus archivos',
      setupTime: '5 min',
      difficulty: 'medium',
      disabled: false,
    },
    {
      id: 'csv-ai',
      label: 'CSV + IA',
      icon: Sparkles,
      imagePath: '/images/AI.webp',
      badge: 'Beta',
      description: 'La IA genera las imágenes',
      setupTime: '10 min',
      difficulty: 'medium',
      isPremium: true,
      disabled: false,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        <Header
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

// ========== COMPONENTS ==========

interface HeaderProps {
  onNavigate: (path: string) => void;
  onLogout: () => void;
  hasCatalogs: boolean;
}

function Header({ onNavigate, onLogout, hasCatalogs }: HeaderProps) {
  return (
    <div className="mb-8 rounded-3xl bg-white/90 border border-slate-200 shadow-lg p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
            <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
            Catálogos profesionales en minutos
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
            Crea tu Catálogo en PDF
          </h1>
          <p className="text-slate-600">
            Conecta tu tienda o sube tus productos y genera catálogos profesionales
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {hasCatalogs && (
            <Button
              variant="outline"
              onClick={() => onNavigate('/my-catalogs')}
              className="gap-2"
            >
              <FileText size={16} />
              Mis Catálogos
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => onNavigate('/history')}
            className="gap-2"
          >
            <History size={16} />
            Historial
          </Button>
          <Button
            variant="ghost"
            onClick={onLogout}
            className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut size={16} />
            Salir
          </Button>
        </div>
      </div>
    </div>
  );
}

interface HeroSectionProps {
  isFirstVisit: boolean;
}

function HeroSection({ isFirstVisit }: HeroSectionProps) {
  if (!isFirstVisit) return null;

  return (
    <div className="bg-linear-to-br from-sky-500 via-blue-600 to-indigo-600 rounded-3xl p-8 md:p-12 text-white mb-8 shadow-xl">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-4">
          <Rocket size={16} />
          <span className="text-sm font-semibold">Bienvenido a Magia PDF</span>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Genera catálogos profesionales sin esfuerzo
        </h2>
        <p className="text-lg text-sky-50 mb-6">
          Conecta tu tienda Shopify o WooCommerce, o sube tus archivos CSV.
          Nosotros nos encargamos del resto.
        </p>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              ✓
            </div>
            <span>Sin código</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              ✓
            </div>
            <span>Setup en minutos</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              ✓
            </div>
            <span>PDFs profesionales</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface RecentCatalogsSectionProps {
  catalogs: CatalogJob[];
  onViewAll: () => void;
}

function RecentCatalogsSection({ catalogs, onViewAll }: RecentCatalogsSectionProps) {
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
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'PENDING':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'FAILED':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'Completado';
      case 'PROCESSING':
        return 'Procesando';
      case 'PENDING':
        return 'En cola';
      case 'FAILED':
        return 'Error';
      default:
        return status;
    }
  };

  return (
    <div className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <FileText className="text-slate-400" size={24} />
        <Badge
          variant="outline"
          className={getStatusColor(catalog.status)}
        >
          {getStatusLabel(catalog.status)}
        </Badge>
      </div>

      <p className="text-sm text-slate-600 mb-3">
        {new Date(catalog.createdAt).toLocaleDateString('es-ES', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })}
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

interface SuccessHeaderProps {
  result: ScrapeResult;
  onReset: () => void;
}

function SuccessHeader({ result, onReset }: SuccessHeaderProps) {
  return (
    <div className="bg-white/95 rounded-2xl shadow-lg p-6 mb-8 border border-slate-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">
            Productos encontrados
          </h2>
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
              {result.totalFound} productos
            </Badge>
            {result.platform && (
              <Badge variant="outline" className="capitalize">
                {result.platform}
              </Badge>
            )}
          </div>
        </div>
        <Button onClick={onReset} variant="outline">
          Nueva búsqueda
        </Button>
      </div>
    </div>
  );
}
