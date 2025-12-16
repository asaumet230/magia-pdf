'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Download, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getProductsForCatalog, CatalogData } from '@/app/actions/catalog-actions';
import Image from 'next/image';

export default function CatalogPage() {
  const router = useRouter();
  const [catalogData, setCatalogData] = useState<CatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const catalogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadCatalogData();
  }, []);

  const loadCatalogData = async () => {
    setLoading(true);
    const data = await getProductsForCatalog();
    setCatalogData(data);
    setLoading(false);
  };

  const generatePDF = async () => {
    if (!catalogRef.current || !catalogData) return;

    // Validación: máximo 50 productos para evitar timeout
    // if (catalogData.totalProducts > 50) {
    //   alert(`Tu catálogo tiene ${catalogData.totalProducts} productos. Por favor genera catálogos de máximo 50 productos para evitar timeouts.`);
    //   return;
    // }

    setGenerating(true);

    try {
      // 1. Extraer estilos CSS computados del DOM
      const styles = Array.from(document.styleSheets)
        .map(styleSheet => {
          try {
            return Array.from(styleSheet.cssRules)
              .map(rule => rule.cssText)
              .join('\n');
          } catch (e) {
            // Algunas hojas de estilo pueden estar bloqueadas por CORS
            console.warn('Could not access stylesheet:', styleSheet.href);
            return '';
          }
        })
        .join('\n');

      // 2. Serializar el HTML del catálogo
      let catalogHTML = catalogRef.current.innerHTML;

      // 3. Convertir URLs relativas a absolutas (incluyendo imágenes optimizadas de Next.js)
      const baseUrl = window.location.origin;

      // Reemplazar URLs relativas por absolutas
      catalogHTML = catalogHTML.replace(/src="\/([^"]+)"/g, `src="${baseUrl}/$1"`);

      // Reemplazar imágenes de Next.js (_next/image) con URLs directas
      // Next.js Image usa: /_next/image?url=ENCODED_URL&w=WIDTH&q=QUALITY
      catalogHTML = catalogHTML.replace(
        /src="[^"]*\/_next\/image\?url=([^&"]+)[^"]*"/g,
        (match, encodedUrl) => {
          try {
            const decodedUrl = decodeURIComponent(encodedUrl);
            // Si la URL ya es absoluta, usarla; si no, hacerla absoluta
            const finalUrl = decodedUrl.startsWith('http') ? decodedUrl : `${baseUrl}${decodedUrl}`;
            return `src="${finalUrl}"`;
          } catch (e) {
            console.error('Error decoding image URL:', e);
            return match; // Mantener original si falla
          }
        }
      );

      // 4. Preparar datos para enviar
      const fileName = `catalogo-${new Date().toISOString().split('T')[0]}`;

      // Debug: Log del HTML procesado (solo en desarrollo)
      if (process.env.NODE_ENV === 'development') {
        console.log('[PDF] HTML length:', catalogHTML.length);
        console.log('[PDF] CSS length:', styles.length);
        // Extraer y mostrar las URLs de imágenes
        const imageUrls = [...catalogHTML.matchAll(/src="([^"]+)"/g)].map(m => m[1]);
        console.log('[PDF] Image URLs:', imageUrls);
      }

      // 5. Llamar al API route
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          html: catalogHTML,
          css: styles,
          fileName,
        }),
      });

      // 4. Manejo de errores
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error del servidor: ${response.status}`);
      }

      // 5. Obtener el PDF como blob
      const pdfBlob = await response.blob();

      // 6. Descargar el PDF
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${fileName}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error('Error generating PDF:', error);

      // Mejor manejo de errores con mensajes específicos
      const errorMessage = error instanceof Error
        ? error.message
        : 'Error desconocido al generar el PDF';

      alert(`Error al generar el PDF: ${errorMessage}. Por favor, intenta de nuevo.`);

    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:140px_140px]" />
        <div className="relative z-10 text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-sky-600" />
          <p className="text-slate-600">Cargando productos para el catálogo...</p>
        </div>
      </div>
    );
  }

  if (!catalogData || catalogData.products.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:140px_140px]" />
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
              No hay productos para generar catálogo
            </h2>
            <p className="text-slate-600 mb-6">
              Primero debes scrapear productos de una tienda para poder generar un catálogo en PDF.
            </p>
            <Button onClick={() => router.push('/')} className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white">
              Ir a scrapear productos
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Split products into pairs (2 per page)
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
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:140px_140px]" />
      <div className="relative z-10 container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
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
              Catálogo listo para PDF
            </div>
          </div>

          <Button
            onClick={generatePDF}
            disabled={generating}
            className="gap-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-md shadow-blue-200/60"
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

        {/* Title */}
        <div className="text-center mb-10 rounded-3xl bg-white/90 border border-slate-200 shadow-[0_20px_80px_rgba(59,130,246,0.08)] p-6 sm:p-8">
          <h1 className="text-4xl font-semibold text-slate-900 mb-3">
            Vista previa del catálogo
          </h1>
          <p className="text-slate-600">
            {catalogData.totalProducts} productos listos para exportar
          </p>
        </div>

        {/* PDF Preview */}
        <div ref={catalogRef} className="space-y-8">
          {/* Cover Page */}
          <div className="catalog-page rounded-lg p-16 flex flex-col items-center justify-center" style={{ backgroundColor: '#F5F3F0', aspectRatio: '210/297', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
            <div style={{ textAlign: 'center' }}>
              <h1 style={{ fontSize: '3.75rem', fontWeight: 'bold', color: '#5A5A5A', marginBottom: '1rem' }}>Catálogo</h1>
              <h2 style={{ fontSize: '1.875rem', color: '#8A8A8A' }}>Actualizado</h2>
            </div>
            <div style={{ marginTop: 'auto' }}>
              <p style={{ fontSize: '0.875rem', color: '#999999' }}>{currentDate}</p>
              <p style={{ fontSize: '0.75rem', color: '#999999', marginTop: '0.5rem' }}>2024-2025</p>
            </div>
          </div>

          {/* Intro Page */}
          <div className="catalog-page rounded-lg p-16 flex flex-col justify-center" style={{ backgroundColor: '#F5F3F0', aspectRatio: '210/297', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#5A5A5A', marginBottom: '2rem' }}>Bienvenido</h2>
            <p style={{ fontSize: '1rem', color: '#666666', lineHeight: '1.625', marginBottom: '1.5rem' }}>
              Este catálogo contiene una selección de {catalogData.totalProducts} productos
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

          {/* Product Pages */}
          {productPairs.map((pair, pageIndex) => (
            <div key={`page-${pageIndex}`} className="catalog-page rounded-lg p-12" style={{ backgroundColor: '#F5F3F0', aspectRatio: '210/297', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem', height: '100%' }}>
                {pair.map((product) => (
                  <div key={product.id} className="rounded-lg overflow-hidden flex flex-col" style={{ backgroundColor: '#FFFFFF' }}>
                    {/* Product Image */}
                    <div className="relative" style={{ aspectRatio: '1/1', backgroundColor: '#E8E6E3' }}>
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.title}
                          fill
                          className="object-cover"
                          unoptimized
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
                <p style={{ fontSize: '0.75rem', color: '#999999' }}>2024-2025</p>
              </div>
            </div>
          ))}

          {/* Contact Page */}
          <div className="catalog-page rounded-lg p-16 flex flex-col" style={{ backgroundColor: '#F5F3F0', aspectRatio: '210/297', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#5A5A5A', marginBottom: '3rem' }}>Contacto</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <p style={{ fontSize: '1rem', color: '#666666' }}>
                <strong>Nombre:</strong> {catalogData.userName}
              </p>
              <p style={{ fontSize: '1rem', color: '#666666' }}>
                <strong>Email:</strong> {catalogData.userEmail}
              </p>
              <p style={{ fontSize: '1rem', color: '#666666' }}>
                <strong>Catálogo generado:</strong> {currentDate}
              </p>
              <p style={{ fontSize: '1rem', color: '#666666', marginTop: '3rem' }}>
                Este catálogo contiene {catalogData.totalProducts} productos únicos
                para tu consideración.
              </p>
            </div>
            <div style={{ marginTop: 'auto' }}>
              <p style={{ fontSize: '0.75rem', color: '#999999' }}>2024-2025</p>
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-white/90 border border-slate-200 rounded-2xl p-6 mt-12 shadow-[0_14px_60px_rgba(59,130,246,0.06)]">
          <h3 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
            <FileText size={18} className="text-sky-600" />
            Sobre tu catálogo
          </h3>
          <ul className="text-sm text-slate-600 space-y-1">
            <li>• Incluye todos tus productos scrapeados</li>
            <li>• Diseño limpio, listo para PDF</li>
            <li>• 2 productos por página para mejor lectura</li>
            <li>• Portada, intro, productos y contacto</li>
            <li>• Listo para compartir o imprimir</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
