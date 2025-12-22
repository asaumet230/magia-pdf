'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Download, FileText, Loader2 } from 'lucide-react';

import { Button } from '@/components/ui';
import { getCatalogById, CatalogData } from '@/app/actions/catalog-actions';

export default function CatalogByIdPage() {
    const router = useRouter();
    const params = useParams<{ id: string }>();
    const [catalogData, setCatalogData] = useState<CatalogData | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const catalogRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (params?.id) {
            loadCatalogData(params.id);
        }
    }, [params?.id]);

    const loadCatalogData = async (catalogId: string) => {
        setLoading(true);
        const data = await getCatalogById(catalogId);
        setCatalogData(data);
        setLoading(false);
    };

    const generatePDF = async () => {
        setGenerating(true);

        try {
            const { requestCatalogGeneration } = await import('@/app/actions/catalog-actions');
            const result = await requestCatalogGeneration();

            if (result.success) {
                router.push('/my-catalogs');
            } else {
                throw new Error('No se pudo iniciar el trabajo');
            }
        } catch (error) {
            console.error('Error initiating PDF generation:', error);
            const errorMessage =
                error instanceof Error ? error.message : 'Error desconocido al solicitar el PDF';
            alert(`Error: ${errorMessage}. Intenta de nuevo.`);
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-100 relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />
                <div className="relative z-10 text-center">
                    <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-sky-600" />
                    <p className="text-slate-600">Cargando productos para el catalogo...</p>
                </div>
            </div>
        );
    }

    if (!catalogData || catalogData.products.length === 0) {
        return (
            <div className="min-h-screen bg-slate-100 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />
                <div className="relative z-10 container mx-auto px-4 py-12 max-w-4xl">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/')}
                        className="mb-4 gap-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                    >
                        <ArrowLeft size={16} />
                        Volver al inicio
                    </Button>

                    <div className="bg-white/95 rounded-3xl shadow-[0_20px_80px_rgba(59,130,246,0.08)] border border-slate-200 p-12 text-center">
                        <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                        <h2 className="text-2xl font-semibold text-slate-900 mb-2">
                            No hay productos para generar catalogo
                        </h2>
                        <p className="text-slate-600 mb-6">
                            Primero debes sincronizar productos para poder generar un catalogo en PDF.
                        </p>
                        <Button
                            onClick={() => router.push('/')}
                            className="bg-linear-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white"
                        >
                            Ir a sincronizar productos
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    const productPairs: typeof catalogData.products[] = [];
    for (let i = 0; i < catalogData.products.length; i += 2) {
        productPairs.push(catalogData.products.slice(i, i + 2));
    }

    const currentDate = new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    return (
        <div className="min-h-screen bg-slate-100 text-slate-900 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />
            <div className="relative z-10 container mx-auto px-4 py-12 max-w-6xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <Button
                            variant="ghost"
                            onClick={() => router.push('/')}
                            className="gap-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                        >
                            <ArrowLeft size={16} />
                            Volver
                        </Button>
                        <div className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
                            <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                            Catalogo listo para PDF
                        </div>
                    </div>

                    <Button
                        onClick={generatePDF}
                        disabled={generating}
                        className="gap-2 bg-linear-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-md shadow-blue-200/60"
                    >
                        {generating ? (
                            <>
                                <Loader2 className="animate-spin" size={16} />
                                Generando PDF...
                            </>
                        ) : (
                            <>
                                <Download size={16} />
                                Descargar PDF
                            </>
                        )}
                    </Button>
                </div>

                <div className="text-center mb-10 rounded-3xl bg-white/90 border border-slate-200 shadow-[0_20px_80px_rgba(59,130,246,0.08)] p-6 sm:p-8">
                    <h1 className="text-4xl font-semibold text-slate-900 mb-3">
                        {catalogData.catalogName || 'Vista previa del catalogo'}
                    </h1>
                    <p className="text-slate-600">
                        {catalogData.totalProducts} productos listos para exportar
                    </p>
                </div>

                <div ref={catalogRef} className="space-y-8">
                    <div
                        className="catalog-page rounded-lg p-16 flex flex-col items-center justify-center"
                        style={{
                            backgroundColor: '#F5F3F0',
                            aspectRatio: '210/297',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                        }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <h1
                                style={{
                                    fontSize: '3.75rem',
                                    fontWeight: 'bold',
                                    color: '#5A5A5A',
                                    marginBottom: '1rem',
                                }}
                            >
                                Catalogo
                            </h1>
                            <h2 style={{ fontSize: '1.875rem', color: '#8A8A8A' }}>
                                Actualizado
                            </h2>
                        </div>
                        <div style={{ marginTop: 'auto' }}>
                            <p style={{ fontSize: '0.875rem', color: '#999999' }}>{currentDate}</p>
                            <p style={{ fontSize: '0.75rem', color: '#999999', marginTop: '0.5rem' }}>
                                2024-2025
                            </p>
                        </div>
                    </div>

                    <div
                        className="catalog-page rounded-lg p-16 flex flex-col justify-center"
                        style={{
                            backgroundColor: '#F5F3F0',
                            aspectRatio: '210/297',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                        }}
                    >
                        <h2
                            style={{
                                fontSize: '2.25rem',
                                fontWeight: 'bold',
                                color: '#5A5A5A',
                                marginBottom: '2rem',
                            }}
                        >
                            Bienvenido
                        </h2>
                        <p
                            style={{
                                fontSize: '1rem',
                                color: '#666666',
                                lineHeight: '1.625',
                                marginBottom: '1.5rem',
                            }}
                        >
                            Este catalogo contiene una seleccion de {catalogData.totalProducts} productos
                            cuidadosamente seleccionados. Cada producto ha sido elegido pensando
                            en ofrecer la mejor calidad y valor para nuestros clientes.
                        </p>
                        <p style={{ fontSize: '1rem', color: '#666666', lineHeight: '1.625' }}>
                            Explore nuestro catalogo y descubra productos unicos que se adaptan
                            a sus necesidades. Estamos comprometidos con la excelencia y la
                            satisfaccion del cliente.
                        </p>
                        <div style={{ marginTop: 'auto' }}>
                            <p style={{ fontSize: '0.75rem', color: '#999999' }}>2024-2025</p>
                        </div>
                    </div>

                    {productPairs.map((pair, pageIndex) => (
                        <div
                            key={`page-${pageIndex}`}
                            className="catalog-page rounded-lg p-12"
                            style={{
                                backgroundColor: '#F5F3F0',
                                aspectRatio: '210/297',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            }}
                        >
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(2, 1fr)',
                                    gap: '2rem',
                                    height: '100%',
                                }}
                            >
                                {pair.map((product) => (
                                    <div
                                        key={product.id}
                                        className="rounded-lg overflow-hidden flex flex-col"
                                        style={{ backgroundColor: '#FFFFFF' }}
                                    >
                                        <div
                                            className="relative"
                                            style={{ aspectRatio: '1/1', backgroundColor: '#E8E6E3' }}
                                        >
                                            {product.image ? (
                                                <Image
                                                    src={product.image}
                                                    alt={product.title}
                                                    fill
                                                    className="object-cover"
                                                    unoptimized
                                                />
                                            ) : (
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        height: '100%',
                                                    }}
                                                >
                                                    <p style={{ fontSize: '0.875rem', color: '#999999' }}>
                                                        Sin imagen
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 flex flex-col" style={{ padding: '1.5rem' }}>
                                            <h3
                                                className="line-clamp-2"
                                                style={{
                                                    fontSize: '1.125rem',
                                                    fontWeight: 'bold',
                                                    color: '#333333',
                                                    marginBottom: '0.5rem',
                                                }}
                                            >
                                                {product.title}
                                            </h3>
                                            <p
                                                style={{
                                                    fontSize: '1.5rem',
                                                    fontWeight: 'bold',
                                                    color: '#5A5A5A',
                                                    marginBottom: '0.75rem',
                                                }}
                                            >
                                                {product.currency} {product.price}
                                            </p>
                                            {(product.shortDescription || product.description) && (
                                                <p
                                                    className="line-clamp-3"
                                                    style={{
                                                        fontSize: '0.875rem',
                                                        color: '#666666',
                                                        lineHeight: '1.5',
                                                        marginBottom: '0.5rem',
                                                    }}
                                                >
                                                    {(product.shortDescription || product.description)?.substring(0, 150)}
                                                </p>
                                            )}
                                            <p
                                                style={{
                                                    fontSize: '0.75rem',
                                                    color: '#999999',
                                                    textTransform: 'uppercase',
                                                    marginTop: 'auto',
                                                }}
                                            >
                                                {product.platform}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
