'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  AlertCircle,
  ExternalLink,
  Key,
  Store,
  Loader2,
  Youtube,
  Eye,
  LogOut,
  Boxes,
  Image as ImageIcon,
  DollarSign,
  Layers,
  PackageCheck,
  FileText,
  Clock,
} from 'lucide-react';
import { Badge, Button, Input } from '@/components/ui';
import {
  ConfigurationCard,
  ConfigurationLayout,
  ConfigurationLoading,
  ConfigurationSteps,
  ConfigurationVideo,
} from '@/components/shared';
import { getLatestCatalogByPlatform } from '@/app/actions/catalog-actions';
import {
  requestCatalogSyncJob,
  getCatalogSyncStatus,
} from '@/app/actions/sync-catalog';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

interface WooCommerceCredentials {
  storeUrl: string;
  consumerKey: string;
  consumerSecret: string;
  isConnected: boolean;
  totalProducts?: number;
  lastSync?: string;
}

interface LatestCatalogSummary {
  catalogId: string;
  catalogName: string;
  url: string;
  totalFound: number;
  totalImages: number;
  totalCategories: number;
  totalInStock: number;
  totalValue: number;
  lastSyncAt: string | Date | null;
}

const WOOCOMMERCE_VIDEO_URL = '';

export default function WooCommerceConfigPage() {
  const router = useRouter();
  const [credentials, setCredentials] = useState<WooCommerceCredentials>({
    storeUrl: '',
    consumerKey: '',
    consumerSecret: '',
    isConnected: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncJobId, setSyncJobId] = useState<string | null>(null);
  const [syncProgress, setSyncProgress] = useState(0);
  const [displayProgress, setDisplayProgress] = useState(0);
  const [latestCatalog, setLatestCatalog] = useState<LatestCatalogSummary | null>(null);
  const [catalogName, setCatalogName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCredentials();
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem('activeCatalogSyncJob');
    if (!raw) return;

    let activeJob: { jobId: string; platform?: 'shopify' | 'woocommerce' } | null = null;
    try {
      activeJob = JSON.parse(raw);
    } catch {
      localStorage.removeItem('activeCatalogSyncJob');
      return;
    }

    if (activeJob?.platform !== 'woocommerce' || !activeJob.jobId) {
      return;
    }

    setSyncJobId(activeJob.jobId);
    setIsSyncing(true);
  }, []);

  const loadCredentials = async () => {
    setIsLoading(true);
    try {
      const [response, latestCatalog] = await Promise.all([
        fetch('/api/credentials/woocommerce'),
        getLatestCatalogByPlatform('woocommerce'),
      ]);
      const data = await response.json();

      if (data.credentials) {
        setCredentials({
          storeUrl: data.credentials.storeUrl || '',
          consumerKey: data.credentials.consumerKey || '',
          consumerSecret: data.credentials.consumerSecret || '',
          isConnected: !!data.credentials.storeUrl,
          totalProducts: data.stats?.totalProducts ?? latestCatalog?.totalFound,
          lastSync: data.stats?.lastSync ?? latestCatalog?.lastSyncAt?.toISOString(),
        });
      }
      setLatestCatalog(latestCatalog);
    } catch (err) {
      console.error('Error loading credentials:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSync = async () => {
    if (!credentials.storeUrl || !credentials.consumerKey || !credentials.consumerSecret) {
      setError('Por favor completa todos los campos');
      return;
    }

    setIsSyncing(true);
    setError(null);

    try {
      const response = await requestCatalogSyncJob({
        url: credentials.storeUrl,
        catalogName: catalogName.trim() || undefined,
        woocommerceCredentials: {
          storeUrl: credentials.storeUrl,
          consumerKey: credentials.consumerKey,
          consumerSecret: credentials.consumerSecret,
        },
      });

      if (!response.success || !response.jobId) {
        setError(response.error || 'No se pudo iniciar la sincronizacion');
        setIsSyncing(false);
        setSyncJobId(null);
        setSyncProgress(0);
        return;
      }

      setSyncJobId(response.jobId);
      setSyncProgress(5);
      setCredentials((prev) => ({ ...prev, isConnected: true }));
      localStorage.setItem(
        'activeCatalogSyncJob',
        JSON.stringify({ jobId: response.jobId, platform: 'woocommerce' })
      );
    } catch (err) {
      console.error('Error syncing:', err);
      setError('Error al conectar con WooCommerce');
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    if (!isSyncing || !syncJobId) return;

    let isActive = true;

    const pollStatus = async () => {
      const status = await getCatalogSyncStatus(syncJobId);
      if (!status || !isActive) return;

      setSyncProgress(status.progress ?? 0);

      if (status.status === 'COMPLETED' && status.catalogId) {
        localStorage.removeItem('activeCatalogSyncJob');
        const catalogId = status.catalogId;
        setLatestCatalog((prev) => (prev ? { ...prev, catalogId } : prev));
        router.push(`/catalog/${status.catalogId}`);
      }

      if (status.status === 'FAILED') {
        localStorage.removeItem('activeCatalogSyncJob');
        setIsSyncing(false);
        setSyncJobId(null);
        setSyncProgress(0);
        setError(status.error || 'Error al sincronizar WooCommerce');
      }
    };

    pollStatus();
    const interval = setInterval(pollStatus, 2000);

    return () => {
      isActive = false;
      clearInterval(interval);
    };
  }, [isSyncing, syncJobId, router]);

  useEffect(() => {
    if (!isSyncing) {
      setDisplayProgress(0);
      return;
    }

    const interval = setInterval(() => {
      setDisplayProgress((prev) => {
        if (syncProgress >= 100) return 100;
        if (syncProgress > prev) return syncProgress;
        if (prev < 99) return prev + 1;
        return prev;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isSyncing, syncProgress]);

  const handleDisconnect = async () => {
    const result = await Swal.fire({
      title: '¿Desconectar WooCommerce?',
      text: 'Esta operación no se puede revertir.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Desconectar',
      cancelButtonText: 'Cancelar',
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      const response = await fetch('/api/credentials/woocommerce', {
        method: 'DELETE',
      });

      if (response.ok) {
        setCredentials({
          storeUrl: '',
          consumerKey: '',
          consumerSecret: '',
          isConnected: false,
        });
        setLatestCatalog(null);
      }
    } catch (err) {
      console.error('Error disconnecting:', err);
      setError('Error al desconectar la tienda');
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value || 0);

  const lastSyncLabel = latestCatalog?.lastSyncAt
    ? new Date(latestCatalog.lastSyncAt).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Sin sincronizar';
  const storeUrlNormalized = credentials.storeUrl
    ? credentials.storeUrl.startsWith('http')
      ? credentials.storeUrl
      : `https://${credentials.storeUrl}`
    : '';

  if (isLoading) {
    return (
      <ConfigurationLoading
        message="Cargando configuración..."
        icon={<Loader2 className="animate-spin text-sky-600" size={48} />}
      />
    );
  }

  if (isSyncing) {
    return (
      <ConfigurationLoading
        title="Sincronizando productos"
        message="Estamos conectando tu tienda WooCommerce."
        description="Esto puede tardar unos minutos. Puedes salir y dejar que se sincronice en segundo plano."
        steps={[
          'Validando credenciales y acceso.',
          'Importando productos e imagenes.',
          'Preparando tu catalogo final.',
        ]}
        progress={displayProgress}
        onExit={() => {
          setIsSyncing(false);
          setSyncJobId(null);
          setSyncProgress(0);
          router.push('/');
        }}
        exitLabel="Salir al inicio"
        icon={<Loader2 className="animate-spin text-sky-600" size={48} />}
      />
    );
  }

  return (
    <ConfigurationLayout
      badgeLabel="WooCommerce"
      badgeIcon={
        <Image
          src="/images/Woocommerce.webp"
          alt="WooCommerce"
          width={18}
          height={18}
          className="rounded-sm"
        />
      }
      title="Conecta tu tienda WooCommerce"
      description="Conecta tu tienda WooCommerce para sincronizar productos con rapidez."
      backLabel="Volver al inicio"
      onBack={() => router.push('/')}
    >
        {/* Connected State */}
        {credentials.isConnected ? (
          <div className="space-y-6">
            <ConfigurationCard className="border-emerald-200">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
                  <Image
                    src="/images/Woocommerce.webp"
                    alt="WooCommerce"
                    width={44}
                    height={44}
                    className="object-contain"
                  />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                        Conectado
                      </Badge>
                      <Badge variant="outline" className="capitalize">
                        WooCommerce
                      </Badge>
                    </div>
                    <Button
                      variant="outline"
                      onClick={handleDisconnect}
                      className="text-red-700 hover:text-red-800 bg-red-50 hover:bg-red-100 border-red-200"
                    >
                      <LogOut size={16} className="mr-2" />
                      Desconectar tienda
                    </Button>
                  </div>

                  <h3 className="text-xl font-semibold text-slate-900 mb-1">
                    Tienda WooCommerce
                  </h3>

                  <div className="flex flex-wrap items-center gap-2 text-slate-600 mb-4">
                    <Store size={16} />
                    <a
                      href={storeUrlNormalized}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-sky-600 underline"
                    >
                      {credentials.storeUrl}
                    </a>
                    <span className="text-slate-400">•</span>
                    <a
                      href={storeUrlNormalized}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-sky-600"
                    >
                      Visitar
                      <ExternalLink size={14} />
                    </a>
                  </div>

                  <div className="pt-2">
                    <p className="text-sm font-semibold text-slate-700 mb-3">
                      Estadísticas
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                      <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sky-700">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Boxes size={16} />
                          Productos
                        </div>
                        <p className="text-2xl font-bold mt-2">
                          {latestCatalog?.totalFound ?? 0}
                        </p>
                      </div>
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <ImageIcon size={16} />
                          Con imagen
                        </div>
                        <p className="text-2xl font-bold mt-2">
                          {latestCatalog?.totalImages ?? 0}
                        </p>
                      </div>
                      <div className="rounded-xl border border-violet-200 bg-violet-50 p-4 text-violet-700">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <DollarSign size={16} />
                          Valor total
                        </div>
                        <p className="text-2xl font-bold mt-2">
                          {formatCurrency(latestCatalog?.totalValue ?? 0)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-700">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <Layers size={16} />
                          Categorías
                        </div>
                        <p className="text-2xl font-bold mt-2">
                          {latestCatalog?.totalCategories ?? 0}
                        </p>
                      </div>
                      <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-teal-700">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                          <PackageCheck size={16} />
                          En stock
                        </div>
                        <p className="text-2xl font-bold mt-2">
                          {latestCatalog?.totalInStock ?? 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-600 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <FileText size={16} />
                      <span>
                        Catálogo: "{latestCatalog?.catalogName || 'Mi Catálogo'}"
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={16} />
                      <span>Última sync: {lastSyncLabel}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={handleSync}
                      disabled={isSyncing}
                      className="flex-1 bg-slate-900 text-white hover:bg-slate-800 font-bold"
                    >
                      {isSyncing ? (
                        <>
                          <Loader2 className="mr-2 animate-spin" size={16} />
                          Sincronizando...
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="mr-2" size={16} />
                          Sincronizar WooCommerce
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => latestCatalog?.catalogId && router.push(`/catalog/${latestCatalog.catalogId}`)}
                      disabled={!latestCatalog?.catalogId}
                      className="flex-1 border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100"
                    >
                      <Eye size={16} className="mr-2" />
                      Ver catalogo
                    </Button>
                  </div>
                </div>
              </div>
            </ConfigurationCard>
          </div>
        ) : (
          <div className="space-y-6">
            <ConfigurationCard>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Credenciales de WooCommerce
              </h2>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                  <AlertCircle className="text-red-600 shrink-0" size={20} />
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    URL de la tienda
                  </label>
                  <Input
                    type="url"
                    placeholder="https://mitienda.com"
                    value={credentials.storeUrl}
                    onChange={(e) =>
                      setCredentials({ ...credentials, storeUrl: e.target.value })
                    }
                    className="h-12 text-base bg-white border-slate-300 shadow-sm focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
                  />
                  <p className="text-sm text-slate-600 mt-2">
                    La URL completa de tu tienda WooCommerce
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Nombre del catálogo (opcional)
                  </label>
                  <Input
                    type="text"
                    placeholder="Catálogo Primavera 2025"
                    value={catalogName}
                    onChange={(e) => setCatalogName(e.target.value)}
                    className="h-12 text-base bg-white border-slate-300 shadow-sm focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
                  />
                  <p className="text-sm text-slate-600 mt-2">
                    Si lo dejas vacío, usaremos un nombre automático.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Consumer Key
                  </label>
                  <Input
                    type="text"
                    placeholder="ck_xxxxxxxxxxxxxxxx"
                    value={credentials.consumerKey}
                    onChange={(e) =>
                      setCredentials({ ...credentials, consumerKey: e.target.value })
                    }
                    className="h-12 text-base bg-white border-slate-300 shadow-sm focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
                  />
                  <p className="text-sm text-slate-600 mt-2">
                    Empieza con <strong>ck_</strong> y se muestra una sola vez.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Consumer Secret
                  </label>
                  <Input
                    type="password"
                    placeholder="cs_xxxxxxxxxxxxxxxx"
                    value={credentials.consumerSecret}
                    onChange={(e) =>
                      setCredentials({ ...credentials, consumerSecret: e.target.value })
                    }
                    className="h-12 text-base bg-white border-slate-300 shadow-sm focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
                  />
                  <p className="text-sm text-slate-600 mt-2">
                    Empieza con <strong>cs_</strong>. Guardalo porque solo aparece al crear la clave.
                  </p>
                </div>

                <Button
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="w-full bg-slate-900 text-white hover:bg-slate-800 font-bold"
                  size="lg"
                >
                  {isSyncing ? (
                    <>
                      <Loader2 className="mr-2 animate-spin" size={16} />
                      Sincronizando...
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="mr-2" size={16} />
                      Sincronizar WooCommerce
                    </>
                  )}
                </Button>
              </div>
            </ConfigurationCard>

            <ConfigurationSteps
              title="Como obtener las credenciales de WooCommerce"
              icon={<Key size={20} />}
              className="border-sky-200"
              steps={[
                {
                  title: 'Accede a tu panel de WordPress',
                  description:
                    'Ingresa a tu tienda WooCommerce con tu usuario administrador.',
                },
                {
                  title: 'Ve a WooCommerce → Ajustes',
                  description:
                    'En el menu lateral, busca la seccion de WooCommerce y haz clic en "Ajustes".',
                },
                {
                  title: 'Abre la pestana "Avanzado"',
                  description:
                    'Haz clic en la pestana "Avanzado" y luego en "REST API".',
                },
                {
                  title: 'Crea una nueva API Key',
                  description: (
                    <>
                      <p className="mb-2">
                        Haz clic en "Anadir clave" y completa los siguientes datos:
                      </p>
                      <ul className="space-y-1 ml-4">
                        <li>
                          • <strong>Descripcion:</strong> "Magia PDF" o el nombre que prefieras
                        </li>
                        <li>
                          • <strong>Usuario:</strong> Selecciona tu usuario administrador
                        </li>
                        <li>
                          • <strong>Permisos:</strong> Selecciona "Lectura" (Read)
                        </li>
                      </ul>
                    </>
                  ),
                },
                {
                  title: 'Copia tus credenciales',
                  description: (
                    <>
                      Una vez generadas, copia el <strong>Consumer Key</strong> y{' '}
                      <strong>Consumer Secret</strong> y pegalos en el formulario de arriba.
                    </>
                  ),
                },
              ]}
              footer={(
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-800 flex items-start gap-2">
                    <AlertCircle className="shrink-0 mt-0.5" size={16} />
                    <span>
                      <strong>Importante:</strong> Guarda tus credenciales de forma segura. El Consumer Secret
                      solo se muestra una vez. Si lo pierdes, deberas generar nuevas credenciales.
                    </span>
                  </p>
                </div>
              )}
            />

            <ConfigurationVideo
              title="Video explicatorio"
              icon={<Youtube size={20} className="text-red-600" />}
              description="Te guiamos paso a paso para conectar tu tienda WooCommerce."
              helperText="Tutorial corto para completar la integracion."
              videoUrl={WOOCOMMERCE_VIDEO_URL}
              videoTitle="Tutorial de conexion WooCommerce"
            />
            
          </div>
        )}
    </ConfigurationLayout>
  );
}
