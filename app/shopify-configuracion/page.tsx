  'use client';

  import { useEffect, useState } from 'react';
  import Image from 'next/image';
  import { useRouter } from 'next/navigation';
  import {
    Key,
    CheckCircle,
    AlertCircle,
    Store,
    ExternalLink,
    Loader2,
    ShieldCheck,
    Youtube,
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
  import { syncCatalog } from '@/app/actions/sync-catalog';

  interface ShopifyCredentialsState {
    shopDomain: string;
    accessToken: string;
    isConnected: boolean;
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
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      loadCredentials();
    }, []);

    const loadCredentials = async () => {
      setIsLoading(true);
      try {
        const data = await getCredentials();
        if (data) {
          setCredentials({
            shopDomain: data.shopifyShopDomain || '',
            accessToken: data.shopifyAccessToken || '',
            isConnected: Boolean(data.shopifyShopDomain && data.shopifyAccessToken),
          });
        }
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
        const result = await syncCatalog({
          url: credentials.shopDomain,
          shopifyCredentials: {
            accessToken: credentials.accessToken,
            shopDomain: credentials.shopDomain,
          },
        });

        if (result.success) {
          if (result.catalogId) {
            router.push(`/catalog/${result.catalogId}`);
            return;
          }
          setCredentials((prev) => ({ ...prev, isConnected: true }));
          setError('No se pudo generar el catalogo automaticamente.');
        } else {
          setError(result.error || 'Error al sincronizar Shopify');
        }
      } catch (err) {
        console.error('Error syncing Shopify:', err);
        setError('Error al sincronizar Shopify');
      } finally {
        setIsSyncing(false);
      }
    };

    const handleDisconnect = async () => {
      if (!confirm('¿Deseas desconectar Shopify de esta cuenta?')) {
        return;
      }

      const result = await deleteShopifyCredentials();
      if (result.success) {
        setCredentials({
          shopDomain: '',
          accessToken: '',
          isConnected: false,
        });
      } else {
        setError(result.error || 'No se pudo desconectar Shopify');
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
          message="Estamos conectando tu tienda Shopify y descargando tu catalogo."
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
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  onClick={handleDisconnect}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
                  Desconectar Shopify
                </Button>
              </div>

              <ConfigurationCard className="border-emerald-200">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                    <CheckCircle className="text-emerald-600" size={28} />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                        Conectado
                      </Badge>
                      <Badge variant="outline">Shopify</Badge>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900">Tienda Shopify</h3>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Store size={16} />
                      <span>{credentials.shopDomain}</span>
                      <ExternalLink size={14} />
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-600">
                      <ShieldCheck size={16} className="inline-block mr-2 text-emerald-600" />
                      Tus credenciales están guardadas y listas para usar.
                    </div>
                  </div>
                </div>
              </ConfigurationCard>

              <ConfigurationVideo
                title="Video explicatorio"
                icon={<Youtube size={20} className="text-red-600" />}
                description="Conoce el paso a paso para conectar tu tienda Shopify."
                helperText="Tutorial corto para que conectes tu tienda sin errores."
                videoUrl={SHOPIFY_VIDEO_URL}
                videoTitle="Tutorial de conexion Shopify"
              />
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
                    Dominio de la tienda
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
                    Ejemplo: mi-tienda.myshopify.com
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
