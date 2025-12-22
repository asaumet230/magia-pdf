'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FileText } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

import { Button } from '@/components/ui';
import { EmptyState, LoadingState, Pagination } from '@/components/shared';
import {
  CatalogFilters,
  CatalogProductCard,
  CatalogProductTable,
  CatalogHeader,
  ViewModeToggle,
} from '@/components/catalog';
import { getCatalogById, CatalogData } from '@/app/actions/catalog-actions';
import {
  CatalogSelectedFilters,
  buildCatalogFilterData,
  filterIndexedProducts,
} from '@/helpers/catalog';

const PAGE_SIZE = 10;
const emptyFilters: CatalogSelectedFilters = {
  categories: [],
  tags: [],
  attributes: {},
};

const ROUTES = {
  HOME: '/',
  CATALOGS: '/catalogs',
} as const;

const MESSAGES = {
  LOADING: 'Cargando productos del catálogo...',
  NO_PRODUCTS: 'Este catálogo no tiene productos',
  NO_PRODUCTS_DESC: 'Sin productos no podemos mostrar el detalle ni generar el PDF.',
  NO_RESULTS: 'No encontramos productos con los filtros actuales.',
  PDF_SUCCESS: '¡PDF generado con éxito!',
  PDF_ERROR: 'Error al generar PDF',
  PDF_ERROR_DESC: 'No se pudo iniciar la generación del PDF. Intenta de nuevo.',
} as const;

type ViewMode = 'cards' | 'table';

export default function CatalogByIdPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [catalogData, setCatalogData] = useState<CatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<CatalogSelectedFilters>(emptyFilters);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!params?.id) return;
    loadCatalogData(params.id);
  }, [params?.id]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedFilters]);

  const loadCatalogData = async (catalogId: string) => {
    setLoading(true);
    const data = await getCatalogById(catalogId);
    setCatalogData(data);
    setLoading(false);
  };

  const filterData = useMemo(
    () => buildCatalogFilterData(catalogData?.products ?? []),
    [catalogData?.products]
  );

  const filteredProducts = useMemo(
    () => filterIndexedProducts(filterData.index, searchQuery, selectedFilters),
    [filterData.index, searchQuery, selectedFilters]
  );

  const totalImages = useMemo(
    () =>
      (catalogData?.products ?? []).filter(
        (product) => Boolean(product.image)
      ).length,
    [catalogData?.products]
  );

  const totalCategories = useMemo(
    () => filterData.schema.categories.length,
    [filterData.schema.categories]
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const generatePDF = async () => {
    setGenerating(true);

    try {
      const { requestCatalogGeneration } = await import('@/app/actions/catalog-actions');
      const result = await requestCatalogGeneration();

      if (result.success) {
        await Swal.fire({
          title: MESSAGES.PDF_SUCCESS,
          text: 'Tu catálogo está siendo generado. Te redirigiremos a la página de catálogos.',
          icon: 'success',
          confirmButtonText: 'Ver catálogos',
          confirmButtonColor: '#0ea5e9',
        });
        router.push(ROUTES.CATALOGS);
      } else {
        throw new Error('No se pudo iniciar el trabajo');
      }
    } catch (error) {
      console.error('Error initiating PDF generation:', error);
      const errorMessage =
        error instanceof Error ? error.message : MESSAGES.PDF_ERROR_DESC;

      await Swal.fire({
        title: MESSAGES.PDF_ERROR,
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#0ea5e9',
      });
      setGenerating(false);
    }
  };

  const toggleSelection = (current: string[], value: string) =>
    current.includes(value) ? current.filter((item) => item !== value) : [...current, value];

  const handleToggleCategory = (value: string) => {
    setSelectedFilters((prev) => ({
      ...prev,
      categories: toggleSelection(prev.categories, value),
    }));
  };

  const handleToggleTag = (value: string) => {
    setSelectedFilters((prev) => ({
      ...prev,
      tags: toggleSelection(prev.tags, value),
    }));
  };

  const handleToggleAttribute = (name: string, value: string) => {
    setSelectedFilters((prev) => {
      const currentValues = prev.attributes[name] || [];
      const nextValues = toggleSelection(currentValues, value);
      const nextAttributes = { ...prev.attributes };

      if (nextValues.length === 0) {
        delete nextAttributes[name];
      } else {
        nextAttributes[name] = nextValues;
      }

      return {
        ...prev,
        attributes: nextAttributes,
      };
    });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedFilters(emptyFilters);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 relative flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)] overflow-hidden" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px] overflow-hidden" />
        <div className="relative z-10">
          <LoadingState message={MESSAGES.LOADING} />
        </div>
      </div>
    );
  }

  if (!catalogData || catalogData.products.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)] overflow-hidden" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px] overflow-hidden" />
        <div className="relative z-10 container mx-auto px-4 py-12 max-w-4xl overflow-visible">
          <CatalogHeader
            catalogName={catalogData?.catalogName || 'Catálogo vacío'}
            platform={catalogData?.platform as 'shopify' | 'woocommerce' | 'csv' || 'shopify'}
            totalProducts={0}
            filteredProducts={0}
          totalCategories={0}
          totalImages={0}
          onGeneratePDF={generatePDF}
          onBack={() => router.push(ROUTES.CATALOGS)}
          onBackHome={() => router.push(ROUTES.HOME)}
          isGenerating={false}
        />

          <div className="bg-white/95 rounded-3xl shadow-lg border border-slate-200 p-12 mt-6">
            <EmptyState
              icon={FileText}
              title={MESSAGES.NO_PRODUCTS}
              description={MESSAGES.NO_PRODUCTS_DESC}
              primaryAction={{
                label: 'Ir a sincronizar productos',
                onClick: () => router.push(ROUTES.HOME),
              }}
              secondaryAction={{
                label: 'Volver a catálogos',
                onClick: () => router.push(ROUTES.CATALOGS),
                variant: 'outline',
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)] overflow-hidden" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px] overflow-hidden" />

      <div className="relative z-10 container mx-auto px-4 py-12 max-w-6xl space-y-6 overflow-visible">
        {/* Header con breadcrumb, título, stats y botón PDF */}
        <CatalogHeader
          catalogName={catalogData.catalogName || 'Detalle del catálogo'}
          platform={catalogData.platform as 'shopify' | 'woocommerce' | 'csv'}
          lastSync={catalogData.lastSyncAt}
          totalProducts={catalogData.totalProducts}
          filteredProducts={filteredProducts.length}
          totalCategories={totalCategories}
          totalImages={totalImages}
          totalValue={catalogData.totalValue}
          currency="USD"
          onGeneratePDF={generatePDF}
          onBack={() => router.push(ROUTES.CATALOGS)}
          onBackHome={() => router.push(ROUTES.HOME)}
          isGenerating={generating}
        />

        {/* Filtros */}
        <CatalogFilters
          searchQuery={searchQuery}
          filterSchema={filterData.schema}
          selectedFilters={selectedFilters}
          onSearchChange={setSearchQuery}
          onToggleCategory={handleToggleCategory}
          onToggleTag={handleToggleTag}
          onToggleAttribute={handleToggleAttribute}
          onClearFilters={handleClearFilters}
        />

        {/* View Mode Toggle */}
        <ViewModeToggle
          value={viewMode}
          onChange={setViewMode}
          currentPage={currentPage}
          totalPages={totalPages}
        />

        {/* Productos (Cards o Tabla) */}
        {paginatedProducts.length === 0 ? (
          <div className="bg-white/95 rounded-3xl shadow-lg border border-slate-200 p-12">
            <EmptyState
              illustration="search"
              title="No encontramos productos"
              description={MESSAGES.NO_RESULTS}
              primaryAction={{
                label: 'Limpiar filtros',
                onClick: handleClearFilters,
                variant: 'outline',
              }}
            />
          </div>
        ) : viewMode === 'table' ? (
          <CatalogProductTable products={paginatedProducts} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {paginatedProducts.map((product) => (
              <CatalogProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Paginación */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
