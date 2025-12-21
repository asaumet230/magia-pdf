'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Key,
  Store,
  Loader2,
  Youtube,
} from 'lucide-react';
import { Badge, Button, Input } from '@/components/ui';
import {
  ConfigurationCard,
  ConfigurationLayout,
  ConfigurationLoading,
  ConfigurationSteps,
  ConfigurationVideo,
} from '@/components/shared';
import { syncCatalog } from '@/app/actions/sync-catalog';

interface WooCommerceCredentials {
  storeUrl: string;
  consumerKey: string;
  consumerSecret: string;
  isConnected: boolean;
  totalProducts?: number;
  lastSync?: string;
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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCredentials();
  }, []);

  const loadCredentials = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/credentials/woocommerce');
      const data = await response.json();

      if (data.credentials) {
        setCredentials({
          storeUrl: data.credentials.storeUrl || '',
          consumerKey: data.credentials.consumerKey || '',
          consumerSecret: data.credentials.consumerSecret || '',
          isConnected: !!data.credentials.storeUrl,
          totalProducts: data.stats?.totalProducts,
          lastSync: data.stats?.lastSync,
        });
      }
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
      const result = await syncCatalog({
        url: credentials.storeUrl,
        woocommerceCredentials: {
          storeUrl: credentials.storeUrl,
          consumerKey: credentials.consumerKey,
          consumerSecret: credentials.consumerSecret,
        },
      });

      if (result.success) {
        if (result.catalogId) {
          router.push(`/catalog/${result.catalogId}`);
          return;
        }

        setCredentials({
          ...credentials,
          isConnected: true,
          totalProducts: result.totalFound,
          lastSync: new Date().toISOString(),
        });
        setError('No se pudo generar el catalogo automaticamente.');
      } else {
        setError(result.error || 'Error al sincronizar');
      }
    } catch (err) {
      console.error('Error syncing:', err);
      setError('Error al conectar con WooCommerce');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('¿Estás seguro de que deseas desconectar esta tienda WooCommerce?')) {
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
        alert('Tienda desconectada exitosamente');
      }
    } catch (err) {
      console.error('Error disconnecting:', err);
      alert('Error al desconectar la tienda');
    }
  };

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
        message="Estamos conectando tu tienda WooCommerce y descargando tu catalogo."
        description="Esto puede tardar unos minutos dependiendo del numero de productos."
        steps={[
          'Validando credenciales y acceso.',
          'Importando productos e imagenes.',
          'Preparando tu catalogo final.',
        ]}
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
            <div className="flex justify-end">
              <Button
                variant="outline"
                onClick={handleDisconnect}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
              >
                Desconectar tienda
              </Button>
            </div>

            <ConfigurationCard className="border-emerald-200">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                  <CheckCircle className="text-emerald-600" size={32} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                      Conectado
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      WooCommerce
                    </Badge>
                  </div>

                  <h3 className="text-xl font-semibold text-slate-900 mb-1">
                    Tienda WooCommerce
                  </h3>

                  <div className="flex items-center gap-2 text-slate-600 mb-4">
                    <Store size={16} />
                    <a
                      href={credentials.storeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-sky-600 underline"
                    >
                      {credentials.storeUrl}
                    </a>
                    <ExternalLink size={14} />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-slate-50 rounded-lg p-3">
                      <p className="text-xs text-slate-600 mb-1">Total Productos</p>
                      <p className="text-2xl font-bold text-slate-900">
                        {credentials.totalProducts || 0}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-3">
                      <p className="text-xs text-slate-600 mb-1">Última Sincronización</p>
                      <p className="text-sm font-semibold text-slate-900">
                        {credentials.lastSync
                          ? new Date(credentials.lastSync).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                          : 'Nunca'}
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="w-full bg-slate-900 text-white hover:bg-slate-800 font-bold"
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
              </div>
            </ConfigurationCard>

            <ConfigurationVideo
              title="Video explicatorio"
              icon={<Youtube size={20} className="text-red-600" />}
              description="Te guiamos paso a paso para conectar tu tienda WooCommerce."
              helperText="Tutorial corto para completar la integracion."
              videoUrl={WOOCOMMERCE_VIDEO_URL}
              videoTitle="Tutorial de conexion WooCommerce"
            />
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
