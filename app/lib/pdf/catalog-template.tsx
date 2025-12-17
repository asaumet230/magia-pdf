import React from 'react';
import { CatalogData } from '@/app/actions/catalog-actions';

interface CatalogTemplateProps {
    data: CatalogData;
    baseUrl: string;
}

export const CatalogTemplate: React.FC<CatalogTemplateProps> = ({ data, baseUrl }) => {
    // Split products into pairs (2 per page)
    const productPairs: typeof data.products[] = [];
    for (let i = 0; i < data.products.length; i += 2) {
        productPairs.push(data.products.slice(i, i + 2));
    }

    const currentDate = new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    // Helper to ensure full URLs
    const getFullUrl = (url: string | null) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    return (
        <div className="pdf-container">
            {/* Cover Page */}
            <div className="catalog-page" style={{ backgroundColor: '#F5F3F0' }}>
                <div className="h-full flex flex-col items-center justify-center p-16">
                    <div className="text-center">
                        <h1 style={{ fontSize: '3.75rem', fontWeight: 'bold', color: '#5A5A5A', marginBottom: '1rem' }}>
                            Catálogo
                        </h1>
                        <h2 style={{ fontSize: '1.875rem', color: '#8A8A8A' }}>
                            Actualizado
                        </h2>
                    </div>
                    <div style={{ marginTop: 'auto' }}>
                        <p style={{ fontSize: '0.875rem', color: '#999999' }}>{currentDate}</p>
                        <p style={{ fontSize: '0.75rem', color: '#999999', marginTop: '0.5rem' }}>2024-2025</p>
                    </div>
                </div>
            </div>

            {/* Intro Page */}
            <div className="catalog-page" style={{ backgroundColor: '#F5F3F0' }}>
                <div className="h-full flex flex-col justify-center p-16">
                    <h2 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#5A5A5A', marginBottom: '2rem' }}>
                        Bienvenido
                    </h2>
                    <p style={{ fontSize: '1rem', color: '#666666', lineHeight: '1.625', marginBottom: '1.5rem' }}>
                        Este catálogo contiene una selección de {data.totalProducts} productos
                        cuidadosamente seleccionados. Cada producto ha sido elegido pensando
                        en ofrecer la mejor calidad y valor para nuestros clientes.
                    </p>
                    <p style={{ fontSize: '1rem', color: '#666666', lineHeight: '1.625' }}>
                        Explore nuestro catálogo y descubra productos únicos que se adaptan
                        a sus necesidades. Estamos comprometidos con la excelencia y la
                        satisfacción del cliente.
                    </p>
                    <div style={{ marginTop: 'auto' }}>
                        <p style={{ fontSize: '0.75rem', color: '#999999' }}>2024-2025</p>
                    </div>
                </div>
            </div>

            {/* Product Pages */}
            {productPairs.map((pair, pageIndex) => (
                <div key={`page-${pageIndex}`} className="catalog-page" style={{ backgroundColor: '#F5F3F0' }}>
                    <div className="h-full p-12">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', height: '100%' }}>
                            {pair.map((product) => (
                                <div key={product.id} className="rounded-lg overflow-hidden flex flex-col" style={{ backgroundColor: '#FFFFFF' }}>
                                    {/* Product Image */}
                                    <div className="relative" style={{ aspectRatio: '1/1', backgroundColor: '#E8E6E3' }}>
                                        {product.image ? (
                                            /* eslint-disable-next-line @next/next/no-img-element */
                                            <img
                                                src={getFullUrl(product.image)!}
                                                alt={product.title}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                                <p style={{ fontSize: '0.875rem', color: '#999999' }}>Sin imagen</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Product Info */}
                                    <div className="flex-1 flex flex-col" style={{ padding: '1.5rem' }}>
                                        <h3 className="line-clamp-2" style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#333333', marginBottom: '0.5rem' }}>
                                            {product.title}
                                        </h3>
                                        <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#5A5A5A', marginBottom: '0.75rem' }}>
                                            {product.currency} {product.price}
                                        </p>
                                        {(product.shortDescription || product.description) && (
                                            <p className="line-clamp-3" style={{ fontSize: '0.875rem', color: '#666666', lineHeight: '1.5', marginBottom: '0.5rem' }}>
                                                {(product.shortDescription || product.description)?.substring(0, 150)}
                                            </p>
                                        )}
                                        <p style={{ fontSize: '0.75rem', color: '#999999', textTransform: 'uppercase', marginTop: 'auto' }}>
                                            {product.platform}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                            <p style={{ fontSize: '0.75rem', color: '#999999' }}>Página {pageIndex + 1}</p>
                        </div>
                    </div>
                </div>
            ))}

            {/* Contact Page */}
            <div className="catalog-page" style={{ backgroundColor: '#F5F3F0' }}>
                <div className="h-full flex flex-col p-16">
                    <h2 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#5A5A5A', marginBottom: '3rem' }}>
                        Contacto
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <p style={{ fontSize: '1rem', color: '#666666' }}>
                            <strong>Nombre:</strong> {data.userName}
                        </p>
                        <p style={{ fontSize: '1rem', color: '#666666' }}>
                            <strong>Email:</strong> {data.userEmail}
                        </p>
                        <p style={{ fontSize: '1rem', color: '#666666' }}>
                            <strong>Catálogo generado:</strong> {currentDate}
                        </p>
                        <p style={{ fontSize: '1rem', color: '#666666', marginTop: '3rem' }}>
                            Este catálogo contiene {data.totalProducts} productos únicos
                            para tu consideración.
                        </p>
                    </div>
                    <div style={{ marginTop: 'auto' }}>
                        <p style={{ fontSize: '0.75rem', color: '#999999' }}>2024-2025</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
