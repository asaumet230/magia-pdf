'use client';

import { useState, useEffect, useTransition } from 'react';
import { getCredentials, saveWooCommerceCredentials, saveShopifyCredentials } from '@/app/actions/credentials-actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Key, Check, Loader2 } from 'lucide-react';

export function CredentialsForm() {
    const [isPending, startTransition] = useTransition();
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    // WooCommerce
    const [wooKey, setWooKey] = useState('');
    const [wooSecret, setWooSecret] = useState('');
    const [wooStoreUrl, setWooStoreUrl] = useState('');

    // Shopify
    const [shopifyToken, setShopifyToken] = useState('');
    const [shopifyDomain, setShopifyDomain] = useState('');

    // Cargar credenciales existentes
    useEffect(() => {
        startTransition(async () => {
            const credentials = await getCredentials();
            if (credentials) {
                setWooKey(credentials.wooCommerceConsumerKey || '');
                setWooSecret(credentials.wooCommerceConsumerSecret || '');
                setWooStoreUrl(credentials.wooCommerceStoreUrl || '');
                setShopifyToken(credentials.shopifyAccessToken || '');
                setShopifyDomain(credentials.shopifyShopDomain || '');
            }
        });
    }, []);

    const handleSaveWooCommerce = () => {
        if (!wooKey || !wooSecret || !wooStoreUrl) {
            setError('Debes completar todos los campos de WooCommerce');
            return;
        }

        setError('');
        setSuccess('');

        startTransition(async () => {
            const result = await saveWooCommerceCredentials(wooKey, wooSecret, wooStoreUrl);
            if (result.success) {
                setSuccess('Credenciales de WooCommerce guardadas correctamente');
                setTimeout(() => setSuccess(''), 3000);
            } else {
                setError(result.error || 'Error al guardar credenciales');
            }
        });
    };

    const handleSaveShopify = () => {
        if (!shopifyToken || !shopifyDomain) {
            setError('Debes completar ambos campos de Shopify');
            return;
        }

        setError('');
        setSuccess('');

        startTransition(async () => {
            const result = await saveShopifyCredentials(shopifyToken, shopifyDomain);
            if (result.success) {
                setSuccess('Credenciales de Shopify guardadas correctamente');
                setTimeout(() => setSuccess(''), 3000);
            } else {
                setError(result.error || 'Error al guardar credenciales');
            }
        });
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Credenciales de API
                </h2>
                <p className="text-gray-600">
                    Guarda tus credenciales para usarlas automáticamente al scrapear
                </p>
            </div>

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
                    <Check size={20} />
                    {success}
                </div>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                    {error}
                </div>
            )}

            {/* WooCommerce Section */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Key className="text-blue-600" size={24} />
                    <h3 className="text-lg font-semibold text-gray-900">
                        WooCommerce API
                    </h3>
                </div>

                <div className="space-y-4">
                    <div>
                        <label htmlFor="woo-url" className="block text-sm font-medium text-gray-700 mb-1">
                            URL de tu Tienda
                        </label>
                        <Input
                            id="woo-url"
                            type="url"
                            value={wooStoreUrl}
                            onChange={(e) => setWooStoreUrl(e.target.value)}
                            placeholder="https://mitienda.com"
                            disabled={isPending}
                        />
                    </div>

                    <div>
                        <label htmlFor="woo-key" className="block text-sm font-medium text-gray-700 mb-1">
                            Consumer Key
                        </label>
                        <Input
                            id="woo-key"
                            type="text"
                            value={wooKey}
                            onChange={(e) => setWooKey(e.target.value)}
                            placeholder="ck_xxxxxxxxxxxxxxxx"
                            disabled={isPending}
                            className="font-mono"
                        />
                    </div>

                    <div>
                        <label htmlFor="woo-secret" className="block text-sm font-medium text-gray-700 mb-1">
                            Consumer Secret
                        </label>
                        <Input
                            id="woo-secret"
                            type="password"
                            value={wooSecret}
                            onChange={(e) => setWooSecret(e.target.value)}
                            placeholder="cs_xxxxxxxxxxxxxxxx"
                            disabled={isPending}
                            className="font-mono"
                        />
                    </div>

                    <Button
                        onClick={handleSaveWooCommerce}
                        disabled={isPending || !wooKey || !wooSecret || !wooStoreUrl}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 animate-spin" size={16} />
                                Guardando...
                            </>
                        ) : (
                            'Guardar WooCommerce'
                        )}
                    </Button>
                </div>
            </div>

            {/* Shopify Section */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Key className="text-purple-600" size={24} />
                    <h3 className="text-lg font-semibold text-gray-900">
                        Shopify API
                    </h3>
                </div>

                <div className="space-y-4">
                    <div>
                        <label htmlFor="shopify-domain" className="block text-sm font-medium text-gray-700 mb-1">
                            Shop Domain
                        </label>
                        <Input
                            id="shopify-domain"
                            type="text"
                            value={shopifyDomain}
                            onChange={(e) => setShopifyDomain(e.target.value)}
                            placeholder="tu-tienda.myshopify.com"
                            disabled={isPending}
                            className="font-mono"
                        />
                    </div>

                    <div>
                        <label htmlFor="shopify-token" className="block text-sm font-medium text-gray-700 mb-1">
                            Access Token
                        </label>
                        <Input
                            id="shopify-token"
                            type="password"
                            value={shopifyToken}
                            onChange={(e) => setShopifyToken(e.target.value)}
                            placeholder="shpat_xxxxxxxxxxxxxxxx"
                            disabled={isPending}
                            className="font-mono"
                        />
                    </div>

                    <Button
                        onClick={handleSaveShopify}
                        disabled={isPending || !shopifyToken || !shopifyDomain}
                        className="w-full bg-purple-600 hover:bg-purple-700"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 animate-spin" size={16} />
                                Guardando...
                            </>
                        ) : (
                            'Guardar Shopify'
                        )}
                    </Button>
                </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                    💡 <strong>Tip:</strong> Las credenciales se usarán automáticamente cuando scrapees tiendas.
                    Si no las configuras, usaremos scraping HTML como alternativa.
                </p>
            </div>
        </div>
    );
}
