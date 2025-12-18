'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ShoppingBag,
  CheckCircle,
  AlertCircle,
  Youtube,
  ExternalLink,
  Key,
  Store,
  Loader2,
} from 'lucide-react';
import { Button, Badge } from '@/components/ui';

interface WooCommerceCredentials {
  storeUrl: string;
  consumerKey: string;
  consumerSecret: string;
  isConnected: boolean;
  totalProducts?: number;
  lastSync?: string;
}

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
      const response = await fetch('/api/credentials/woocommerce/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeUrl: credentials.storeUrl,
          consumerKey: credentials.consumerKey,
          consumerSecret: credentials.consumerSecret,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCredentials({
          ...credentials,
          isConnected: true,
          totalProducts: data.totalProducts,
          lastSync: new Date().toISOString(),
        });
        alert('¡WooCommerce sincronizado exitosamente!');
      } else {
        setError(data.error || 'Error al sincronizar');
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
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin mx-auto mb-4 text-sky-600" size={48} />
          <p className="text-slate-600">Cargando configuración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push('/')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2" size={16} />
            Volver al Home
          </Button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <ShoppingBag className="text-purple-600" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Configuración WooCommerce
              </h1>
              <p className="text-slate-600">
                Conecta tu tienda WooCommerce para sincronizar productos
              </p>
            </div>
          </div>
        </div>

        {/* Connected State */}
        {credentials.isConnected ? (
          <div className="space-y-6">
            {/* Disconnect Button */}
            <div className="flex justify-end">
              <Button
                variant="outline"
                onClick={handleDisconnect}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
              >
                Desconectar tienda
              </Button>
            </div>

            {/* Connected Card */}
            <div className="bg-white rounded-2xl border-2 border-emerald-200 p-6">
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

                  <Button onClick={handleSync} disabled={isSyncing} className="w-full">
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
            </div>
          </div>
        ) : (
          /* Not Connected State */
          <div className="space-y-6">
            {/* Credentials Form */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Credenciales de WooCommerce
              </h2>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                  <AlertCircle className="text-red-600 shrink-0" size={20} />
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    URL de la tienda
                  </label>
                  <input
                    type="url"
                    placeholder="https://mitienda.com"
                    value={credentials.storeUrl}
                    onChange={(e) =>
                      setCredentials({ ...credentials, storeUrl: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    La URL completa de tu tienda WooCommerce
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Consumer Key
                  </label>
                  <input
                    type="text"
                    placeholder="ck_xxxxxxxxxxxxxxxx"
                    value={credentials.consumerKey}
                    onChange={(e) =>
                      setCredentials({ ...credentials, consumerKey: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Consumer Secret
                  </label>
                  <input
                    type="password"
                    placeholder="cs_xxxxxxxxxxxxxxxx"
                    value={credentials.consumerSecret}
                    onChange={(e) =>
                      setCredentials({ ...credentials, consumerSecret: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <Button
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="w-full"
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
            </div>

            {/* Instructions */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Key size={20} />
                Cómo obtener las credenciales de WooCommerce
              </h2>

              <div className="space-y-4 text-slate-700">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0 font-semibold text-sky-700">
                    1
                  </div>
                  <div>
                    <p className="font-medium mb-1">Accede a tu panel de WordPress</p>
                    <p className="text-sm text-slate-600">
                      Ingresa a tu tienda WooCommerce con tu usuario administrador
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0 font-semibold text-sky-700">
                    2
                  </div>
                  <div>
                    <p className="font-medium mb-1">Ve a WooCommerce → Ajustes</p>
                    <p className="text-sm text-slate-600">
                      En el menú lateral, busca la sección de WooCommerce y haz clic en "Ajustes"
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0 font-semibold text-sky-700">
                    3
                  </div>
                  <div>
                    <p className="font-medium mb-1">Abre la pestaña "Avanzado"</p>
                    <p className="text-sm text-slate-600">
                      Haz clic en la pestaña "Avanzado" y luego en "REST API"
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0 font-semibold text-sky-700">
                    4
                  </div>
                  <div>
                    <p className="font-medium mb-1">Crea una nueva API Key</p>
                    <p className="text-sm text-slate-600 mb-2">
                      Haz clic en "Añadir clave" y completa los siguientes datos:
                    </p>
                    <ul className="text-sm text-slate-600 space-y-1 ml-4">
                      <li>• <strong>Descripción:</strong> "Magia PDF" o el nombre que prefieras</li>
                      <li>• <strong>Usuario:</strong> Selecciona tu usuario administrador</li>
                      <li>• <strong>Permisos:</strong> Selecciona "Lectura" (Read)</li>
                    </ul>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0 font-semibold text-sky-700">
                    5
                  </div>
                  <div>
                    <p className="font-medium mb-1">Copia tus credenciales</p>
                    <p className="text-sm text-slate-600">
                      Una vez generadas, copia el <strong>Consumer Key</strong> y{' '}
                      <strong>Consumer Secret</strong> y pégalos en el formulario de arriba
                    </p>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4">
                  <p className="text-sm text-amber-800 flex items-start gap-2">
                    <AlertCircle className="shrink-0 mt-0.5" size={16} />
                    <span>
                      <strong>Importante:</strong> Guarda tus credenciales de forma segura. El Consumer Secret
                      solo se muestra una vez. Si lo pierdes, deberás generar nuevas credenciales.
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Video Tutorial */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Youtube size={20} className="text-red-600" />
                Video Tutorial
              </h2>

              <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200">
                {/* YouTube embed will go here */}
                <div className="text-center">
                  <Youtube className="mx-auto mb-2 text-slate-400" size={48} />
                  <p className="text-slate-600 text-sm">
                    Video tutorial próximamente
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-3 text-center">
                Te guiaremos paso a paso para conectar tu tienda WooCommerce
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
