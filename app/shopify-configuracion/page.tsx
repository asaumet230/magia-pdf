  'use client';

  import { useEffect, useState } from 'react';
  import Image from 'next/image';
  import { useRouter } from 'next/navigation';
  import {
    Key,
    AlertCircle,
    Store,
    ExternalLink,
    Loader2,
    ShieldCheck,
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
  
  import { Button, Badge, Input } from '@/components/ui';

import {
  ConfigurationCard,
  ConfigurationLayout,
  ConfigurationLoading,
  ConfigurationSteps,
  ConfigurationVideo,
} from '@/components/shared';

import {
  getCredentials,
  deleteShopifyCredentials,
} from '@/app/actions/credentials-actions';
import { getLatestCatalogByPlatform } from '@/app/actions/catalog-actions';
import {
  requestCatalogSyncJob,
  getCatalogSyncStatus,
} from '@/app/actions/sync-catalog';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

  interface ShopifyCredentialsState {
    shopDomain: string;
    accessToken: string;
    isConnected: boolean;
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

  const SHOPIFY_VIDEO_URL = '';

  export default function ShopifyConfigPage() {
    const router = useRouter();
    const [credentials, setCredentials] = useState<ShopifyCredentialsState>({
      shopDomain: '',
      accessToken: '',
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

      if (activeJob?.platform !== 'shopify' || !activeJob.jobId) {
        return;
      }

      setSyncJobId(activeJob.jobId);
      setIsSyncing(true);
    }, []);

    const loadCredentials = async () => {
      setIsLoading(true);
      try {
        const [data, latestCatalog] = await Promise.all([
          getCredentials(),
          getLatestCatalogByPlatform('shopify'),
        ]);
        if (data) {
          setCredentials({
            shopDomain: data.shopifyShopDomain || '',
            accessToken: data.shopifyAccessToken || '',
            isConnected: Boolean(data.shopifyShopDomain && data.shopifyAccessToken),
          });
        }
        setLatestCatalog(latestCatalog);
      } catch (err) {
        console.error('Error loading Shopify credentials:', err);
      } finally {
        setIsLoading(false);
      }
    };

    const handleSave = async () => {
      if (!credentials.shopDomain || !credentials.accessToken) {
        setError('Completa el dominio y el token de acceso');
        return;
      }

      setIsSyncing(true);
      setError(null);

      try {
        const response = await requestCatalogSyncJob({
          url: credentials.shopDomain,
          catalogName: catalogName.trim() || undefined,
          shopifyCredentials: {
            accessToken: credentials.accessToken,
            shopDomain: credentials.shopDomain,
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
          JSON.stringify({ jobId: response.jobId, platform: 'shopify' })
        );
      } catch (err) {
        console.error('Error syncing Shopify:', err);
        setError('Error al sincronizar Shopify');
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
          setError(status.error || 'Error al sincronizar Shopify');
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
        title: '¿Desconectar Shopify?',
        text: 'Esta operación no se puede revertir.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Desconectar',
        cancelButtonText: 'Cancelar',
      });

      if (!result.isConfirmed) {
        return;
      }

      const response = await deleteShopifyCredentials();
      if (response.success) {
        setCredentials({
          shopDomain: '',
          accessToken: '',
          isConnected: false,
        });
        setLatestCatalog(null);
      } else {
        setError(response.error || 'No se pudo desconectar Shopify');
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
    const shopUrl = credentials.shopDomain
      ? credentials.shopDomain.startsWith('http')
        ? credentials.shopDomain
        : `https://${credentials.shopDomain}`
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
          message="Estamos conectando tu tienda Shopify."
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
        badgeLabel="Shopify"
        badgeIcon={
          <Image
            src="/images/Shopify.webp"
            alt="Shopify"
            width={18}
            height={18}
            className="rounded-sm"
          />
        }
        title="Conecta tu tienda Shopify"
        description="Guarda tu dominio y token para importar productos con mayor velocidad y precision."
        backLabel="Volver al inicio"
        onBack={() => router.push('/')}
      >
          {credentials.isConnected ? (
            <div className="space-y-6">
              <ConfigurationCard className="border-emerald-200">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
                    <Image
                      src="/images/Shopify.webp"
                      alt="Shopify"
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                          Conectado
                        </Badge>
                        <Badge variant="outline">Shopify</Badge>
                      </div>
                      <Button
                        variant="outline"
                        onClick={handleDisconnect}
                        className="text-red-700 hover:text-red-800 bg-red-50 hover:bg-red-100 border-red-200"
                      >
                        <LogOut size={16} className="mr-2" />
                        Desconectar Shopify
                      </Button>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900">Tienda Shopify</h3>
                    <div className="flex flex-wrap items-center gap-2 text-slate-600">
                      <Store size={16} />
                      <a
                        href={shopUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-sky-600"
                      >
                        {credentials.shopDomain}
                      </a>
                      <span className="text-slate-400">•</span>
                      <a
                        href={shopUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-sky-600"
                      >
                        Visitar
                        <ExternalLink size={14} />
                      </a>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-600">
                      <ShieldCheck size={16} className="inline-block mr-2 text-emerald-600" />
                      Tus credenciales están guardadas y listas para usar.
                    </div>
                    <div className="pt-2">
                      <p className="text-sm font-semibold text-slate-700 mb-3">
                        Estadísticas
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-600 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                      <Button
                        onClick={handleSave}
                        disabled={isSyncing}
                        className="flex-1 bg-slate-900 text-white hover:bg-slate-800 font-bold"
                      >
                        Sincronizar Shopify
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
                  Credenciales de Shopify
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
                    type="text"
                    placeholder="tu-tienda.myshopify.com"
                    value={credentials.shopDomain}
                    onChange={(e) =>
                      setCredentials({ ...credentials, shopDomain: e.target.value })
                    }
                    className="h-12 text-base bg-white border-slate-300 shadow-sm focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
                  />
                  <p className="text-sm text-slate-600 mt-2">
                    Ejemplo: https://mi-tienda.myshopify.com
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
                      Access Token
                    </label>
                  <Input
                    type="password"
                    placeholder="shpat_xxxxxxxxxxxxxxxx"
                    value={credentials.accessToken}
                    onChange={(e) =>
                      setCredentials({ ...credentials, accessToken: e.target.value })
                    }
                    className="h-12 text-base bg-white border-slate-300 shadow-sm focus-visible:border-sky-500 focus-visible:ring-sky-500/30"
                  />
                  <p className="text-sm text-slate-600 mt-2">
                    Copia y pega el token tal como lo genera Shopify.
                  </p>
                </div>

                  <Button
                    onClick={handleSave}
                    disabled={isSyncing}
                    className="w-full bg-slate-900 text-white hover:bg-slate-800 font-bold"
                  >
                    {isSyncing ? (
                      <>
                        <Loader2 className="mr-2 animate-spin" size={16} />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Key className="mr-2" size={16} />
                        Sincronizar Shopify
                      </>
                    )}
                  </Button>
                </div>
              </ConfigurationCard>

              <ConfigurationSteps
                title="Como obtener el token de Shopify"
                icon={<Key size={20} />}
                className="border-sky-200"
                steps={[
                  {
                    title: 'Accede al panel de Shopify',
                    description:
                      'Inicia sesion en tu tienda con un usuario administrador para poder crear la app.',
                  },
                  {
                    title: 'Crea una app privada',
                    description:
                      'Ve a Configuracion → Apps y canales y crea una app personalizada para esta integracion.',
                  },
                  {
                    title: 'Activa permisos de lectura',
                    description:
                      'Selecciona permisos de lectura para productos e inventario (y otros datos que quieras importar).',
                  },
                  {
                    title: 'Copia el Access Token',
                    description:
                      'Genera el Access Token, copialo de inmediato y pegalo arriba. Solo se muestra una vez.',
                  },
                ]}
              />

              <ConfigurationVideo
                title="Video explicatorio"
                icon={<Youtube size={20} className="text-red-600" />}
                description="Conoce el paso a paso para conectar tu tienda Shopify."
                helperText="Tutorial corto para que conectes tu tienda sin errores."
                videoUrl={SHOPIFY_VIDEO_URL}
                videoTitle="Tutorial de conexion Shopify"
              />
        
            </div>

            
          )}
      </ConfigurationLayout>
    );
  }
