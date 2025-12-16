'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Key, ChevronDown, ChevronUp, History, Zap, LogOut, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Product, ScrapeResult } from '@/app/types/product';
import { ProductGrid } from '@/app/components/ProductGrid';
import { LoadingState } from '@/app/components/LoadingState';
import { ErrorState } from '@/app/components/ErrorState';
import { scrapeProducts } from '@/app/actions/scrape-products';
import { getCredentials } from '@/app/actions/credentials-actions';
import { logout } from '@/app/actions/auth-actions';

type ViewState = 'idle' | 'loading' | 'success' | 'error';

interface UserCredentials {
  wooCommerceConsumerKey: string | null;
  wooCommerceConsumerSecret: string | null;
  wooCommerceStoreUrl: string | null;
  shopifyAccessToken: string | null;
  shopifyShopDomain: string | null;
}

export default function Home() {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [viewState, setViewState] = useState<ViewState>('idle');
  const [result, setResult] = useState<ScrapeResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const [credentials, setCredentials] = useState<UserCredentials | null>(null);
  const [loadingCredentials, setLoadingCredentials] = useState(true);

  // Cargar credenciales al montar el componente
  useEffect(() => {
    loadUserCredentials();
  }, []);

  const loadUserCredentials = async () => {
    const creds = await getCredentials();
    setCredentials(creds);
    setLoadingCredentials(false);
  };

  const handleScrape = () => {
    if (!url.trim()) return;

    setViewState('loading');

    startTransition(async () => {
      // Las credenciales se obtienen automáticamente del usuario
      const scrapeResult = await scrapeProducts(url);

      console.log(scrapeResult);

      setResult(scrapeResult);
      setViewState(scrapeResult.success ? 'success' : 'error');
    });
  };

  // Scrapear directamente con credenciales guardadas de WooCommerce
  const handleQuickScrapeWooCommerce = () => {
    if (!credentials?.wooCommerceStoreUrl) return;

    setViewState('loading');
    const storeUrl = credentials.wooCommerceStoreUrl;

    startTransition(async () => {
      const scrapeResult = await scrapeProducts(storeUrl);

      console.log(scrapeResult);

      setResult(scrapeResult);
      setViewState(scrapeResult.success ? 'success' : 'error');
    });
  };

  // Scrapear directamente con credenciales guardadas de Shopify
  const handleQuickScrapeShopify = () => {
    if (!credentials?.shopifyShopDomain) return;

    const shopifyUrl = credentials.shopifyShopDomain.startsWith('http')
      ? credentials.shopifyShopDomain
      : `https://${credentials.shopifyShopDomain}`;

    setViewState('loading');

    startTransition(async () => {
      const scrapeResult = await scrapeProducts(shopifyUrl);

      console.log(scrapeResult);

      setResult(scrapeResult);
      setViewState(scrapeResult.success ? 'success' : 'error');
    });
  };

  const handleReset = () => {
    setUrl('');
    setViewState('idle');
    setResult(null);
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

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:140px_140px]" />
      <div className="relative z-10 container mx-auto px-4 py-12 max-w-6xl">
        <Header />

        {/* Quick Scrape Buttons - Solo si tiene credenciales */}
        {!loadingCredentials && (hasWooCommerceConfig || hasShopifyConfig) && (
          <QuickScrapeSection
            hasWooCommerce={hasWooCommerceConfig}
            hasShopify={hasShopifyConfig}
            onScrapeWooCommerce={handleQuickScrapeWooCommerce}
            onScrapeShopify={handleQuickScrapeShopify}
            isLoading={viewState === 'loading'}
            wooCommerceUrl={credentials?.wooCommerceStoreUrl || ''}
            shopifyDomain={credentials?.shopifyShopDomain || ''}
          />
        )}

        <SearchSection
          url={url}
          onUrlChange={setUrl}
          onScrape={handleScrape}
          isLoading={viewState === 'loading'}
          hasCredentials={hasWooCommerceConfig || hasShopifyConfig}
        />
        <ResultsSection
          viewState={viewState}
          result={result}
          onReset={handleReset}
        />
      </div>
    </div>
  );
}

function Header() {
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="mb-12 rounded-3xl bg-white/90 border border-slate-200 shadow-[0_20px_80px_rgba(59,130,246,0.08)] p-6 sm:p-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
            <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
            Catálogos claros, a pocos clicks
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-semibold text-slate-900 leading-tight">
              Scrapea, guarda y genera PDFs sin fricción.
            </h1>
            <p className="mt-2 text-slate-600 text-lg">
              Conecta Shopify o WooCommerce, guarda en base de datos y exporta catálogos listos para tu equipo.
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
            onClick={() => router.push('/history')}
            className="gap-2 border-slate-200 text-slate-800 hover:bg-slate-100"
          >
            <History size={16} />
            Historial
          </Button>
          <Button
            onClick={() => router.push('/catalog')}
            className="gap-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white"
          >
            <FileText size={16} />
            Generar PDF
          </Button>
          <Button
            variant="ghost"
            onClick={handleLogout}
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

interface QuickScrapeSectionProps {
  hasWooCommerce: boolean;
  hasShopify: boolean;
  onScrapeWooCommerce: () => void;
  onScrapeShopify: () => void;
  isLoading: boolean;
  wooCommerceUrl: string;
  shopifyDomain: string;
}

function QuickScrapeSection({
  hasWooCommerce,
  hasShopify,
  onScrapeWooCommerce,
  onScrapeShopify,
  isLoading,
  wooCommerceUrl,
  shopifyDomain,
}: QuickScrapeSectionProps) {
  return (
    <div className="bg-white/95 rounded-3xl shadow-[0_20px_80px_rgba(59,130,246,0.08)] p-8 mb-8 border border-slate-200">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Zap className="text-amber-500" size={28} />
          <h2 className="text-2xl font-semibold text-slate-900">
            Scraping rápido
          </h2>
        </div>
        <p className="text-slate-600">
          Usa tus credenciales guardadas y scrapea toda la tienda en un click.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hasWooCommerce && (
          <div className="rounded-2xl p-6 border border-sky-200 bg-gradient-to-br from-sky-50 via-white to-white shadow-md shadow-sky-100/60">
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-sky-600">WooCommerce</Badge>
              </div>
              <p className="text-sm text-slate-700 truncate" title={wooCommerceUrl}>
                {wooCommerceUrl}
              </p>
            </div>
            <Button
              onClick={onScrapeWooCommerce}
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold"
            >
              <Zap className="mr-2" size={20} />
              {isLoading ? 'Scrapeando...' : 'Scrapear WooCommerce'}
            </Button>
          </div>
        )}

        {hasShopify && (
          <div className="rounded-2xl p-6 border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-white shadow-md shadow-indigo-100/60">
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-indigo-600">Shopify</Badge>
              </div>
              <p className="text-sm text-slate-700 truncate" title={shopifyDomain}>
                {shopifyDomain}
              </p>
            </div>
            <Button
              onClick={onScrapeShopify}
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white font-semibold"
            >
              <Zap className="mr-2" size={20} />
              {isLoading ? 'Scrapeando...' : 'Scrapear Shopify'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

interface SearchSectionProps {
  url: string;
  onUrlChange: (url: string) => void;
  onScrape: () => void;
  isLoading: boolean;
  hasCredentials: boolean;
}

function SearchSection({
  url,
  onUrlChange,
  onScrape,
  isLoading,
  hasCredentials,
}: SearchSectionProps) {
  const router = useRouter();

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isLoading) {
      onScrape();
    }
  };

  return (
    <div className="bg-white/95 rounded-3xl shadow-[0_16px_60px_rgba(59,130,246,0.06)] p-8 mb-12 border border-slate-200">
      {hasCredentials && (
        <div className="mb-4 text-center">
          <p className="text-sm text-slate-600">
            O ingresa una URL diferente para scrapear otra tienda
          </p>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-4">
        <Input
          type="url"
          placeholder="https://ejemplo.com"
          value={url}
          onChange={(e) => onUrlChange(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
          className="flex-1 h-14 text-lg"
        />
        <Button
          onClick={onScrape}
          disabled={isLoading || !url.trim()}
          className="h-14 px-8 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold shadow-md shadow-blue-200/60"
        >
          <Search className="mr-2" size={20} />
          Scrapear
        </Button>
      </div>

      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap gap-2 items-center justify-between">
          <div className="flex gap-2 items-center">
            <span className="text-sm text-slate-600">Plataformas soportadas:</span>
            <Badge variant="secondary">Shopify</Badge>
            <Badge variant="secondary">WooCommerce</Badge>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/settings')}
            className="gap-2 border-slate-200 text-slate-800 hover:bg-slate-100"
          >
            <Key size={16} />
            Configurar Credenciales
          </Button>
        </div>

        <p className="text-xs text-slate-600 border-t border-slate-200 pt-4">
          💡 <strong>Tip:</strong> Configura tus credenciales de API en Configuración para un scraping más rápido y confiable.
        </p>
      </div>
    </div>
  );
}

interface ResultsSectionProps {
  viewState: ViewState;
  result: ScrapeResult | null;
  onReset: () => void;
}

function ResultsSection({ viewState, result, onReset }: ResultsSectionProps) {
  if (viewState === 'idle') {
    return <IdleState />;
  }

  if (viewState === 'loading') {
    return <LoadingState />;
  }

  if (viewState === 'error' && result) {
    return <ErrorState message={result.error || 'Error desconocido'} onRetry={onReset} />;
  }

  if (viewState === 'success' && result) {
    return <SuccessState result={result} onReset={onReset} />;
  }

  return null;
}

function IdleState() {
  return (
    <div className="text-center py-16">
      <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-sky-100 to-blue-100 rounded-full flex items-center justify-center shadow-md shadow-blue-100/60">
        <Search className="w-12 h-12 text-sky-600" />
      </div>
      <h3 className="text-xl font-semibold text-slate-800 mb-2">
        Ingresa una URL para comenzar
      </h3>
      <p className="text-slate-600">
        Soportamos tiendas Shopify y WooCommerce
      </p>
    </div>
  );
}

interface SuccessStateProps {
  result: ScrapeResult;
  onReset: () => void;
}

function SuccessState({ result, onReset }: SuccessStateProps) {
  return (
    <div>
      <ResultHeader result={result} onReset={onReset} />
      <ProductGrid products={result.products} />
    </div>
  );
}

interface ResultHeaderProps {
  result: ScrapeResult;
  onReset: () => void;
}

function ResultHeader({ result, onReset }: ResultHeaderProps) {
  return (
    <div className="bg-white/95 rounded-2xl shadow-[0_12px_50px_rgba(59,130,246,0.08)] p-6 mb-8 border border-slate-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">
            Resultados del Scraping
          </h2>
          <div className="flex items-center gap-3">
            <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
              {result.totalFound} productos encontrados
            </Badge>
            {result.platform && (
              <Badge variant="outline" className="capitalize border-slate-200 text-slate-700">
                {result.platform}
              </Badge>
            )}
          </div>
        </div>
        <Button
          onClick={onReset}
          variant="outline"
          className="border-slate-200 text-slate-800 hover:bg-slate-100"
        >
          Nueva búsqueda
        </Button>
      </div>
    </div>
  );
}
