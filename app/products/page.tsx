'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  RefreshCw,
  Search,
  Filter,
  Grid3x3,
  List,
  FileText,
  Trash2,
  Download,
  CheckSquare,
  Square,
} from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { getProductsByCatalogId, syncCatalog } from '@/app/actions/catalog-management';

type ViewMode = 'table' | 'grid';

interface CatalogData {
  catalogId: string;
  catalogName: string;
  platform: string;
  products: any[];
  storeName: string;
  userEmail: string;
  userName: string;
  totalProducts: number;
}

function ProductsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const catalogId = searchParams.get('catalogId');

  const [catalogData, setCatalogData] = useState<CatalogData | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (catalogId) {
      loadData();
    }
  }, [catalogId]);

  const loadData = async () => {
    if (!catalogId) return;

    setIsLoading(true);
    const data = await getProductsByCatalogId(catalogId);
    setCatalogData(data);
    setIsLoading(false);
  };

  const handleSelectAll = () => {
    if (!catalogData) return;

    if (selectedIds.size === catalogData.products.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(catalogData.products.map((p) => p.id)));
    }
  };

  const handleSelectProduct = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleGeneratePDF = () => {
    if (!catalogId) return;

    // Save catalog ID and selected product IDs to localStorage
    localStorage.setItem('selectedCatalogId', catalogId);

    if (selectedIds.size > 0) {
      localStorage.setItem('selectedProductIds', JSON.stringify(Array.from(selectedIds)));
    } else {
      // If no products selected, use all products
      localStorage.setItem('selectedProductIds', JSON.stringify(catalogData?.products.map(p => p.id) || []));
    }
    router.push('/catalog');
  };

  const handleSync = async () => {
    if (!catalogId) return;

    try {
      const result = await syncCatalog(catalogId);
      if (result.success) {
        await loadData();
        alert('Catálogo sincronizado exitosamente');
      } else {
        alert(`Error al sincronizar: ${result.error}`);
      }
    } catch (error) {
      console.error('Error syncing:', error);
      alert('Error al sincronizar el catálogo');
    }
  };

  const filteredProducts =
    catalogData?.products.filter((p) =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  if (!catalogId) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <FileText className="mx-auto mb-4 text-slate-400" size={64} />
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">
            No se especificó un catálogo
          </h2>
          <p className="text-slate-600 mb-6">
            Por favor selecciona un catálogo desde el Home
          </p>
          <Button onClick={() => router.push('/')}>
            <ArrowLeft className="mr-2" size={16} />
            Volver al Home
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto mb-4 text-sky-600" size={48} />
          <p className="text-slate-600">Cargando productos...</p>
        </div>
      </div>
    );
  }

  if (!catalogData || catalogData.products.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <FileText className="mx-auto mb-4 text-slate-400" size={64} />
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">
            No hay productos disponibles
          </h2>
          <p className="text-slate-600 mb-6">
            Conecta una fuente de productos desde el Home para comenzar
          </p>
          <Button onClick={() => router.push('/')}>
            <ArrowLeft className="mr-2" size={16} />
            Volver al Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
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

          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {catalogData.catalogName}
          </h1>
          <p className="text-slate-600">
            Gestiona y selecciona los productos para tu catálogo
          </p>
        </div>

        {/* Catalog Info Banner */}
        {catalogData && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 capitalize">
                  {catalogData.platform}
                </Badge>
                <span className="text-slate-700 font-semibold">
                  {catalogData.catalogName}
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-600">
                  {catalogData.totalProducts} productos
                </span>
              </div>
              {catalogData.platform !== 'csv' && (
                <Button variant="outline" size="sm" onClick={handleSync}>
                  <RefreshCw className="mr-2" size={14} />
                  Sincronizar
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Actions Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6">
          {/* Search */}
          <div className="mb-4">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {/* Selection and View Controls */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
              >
                {selectedIds.size === catalogData.products.length ? (
                  <>
                    <CheckSquare className="mr-2" size={16} />
                    Deseleccionar todos
                  </>
                ) : (
                  <>
                    <Square className="mr-2" size={16} />
                    Seleccionar todos
                  </>
                )}
              </Button>
              {selectedIds.size > 0 && (
                <span className="text-sm text-slate-600">
                  {selectedIds.size} seleccionado{selectedIds.size > 1 ? 's' : ''}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'table' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('table')}
              >
                <List size={16} />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid3x3 size={16} />
              </Button>
            </div>
          </div>
        </div>

        {/* Products Display */}
        {viewMode === 'table' ? (
          <ProductTable
            products={filteredProducts}
            selectedIds={selectedIds}
            onSelectProduct={handleSelectProduct}
          />
        ) : (
          <ProductGrid
            products={filteredProducts}
            selectedIds={selectedIds}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {/* Footer Actions */}
        <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-slate-600">
              Mostrando {filteredProducts.length} de {catalogData.totalProducts} productos
              {selectedIds.size > 0 && (
                <span className="ml-2 font-semibold text-sky-600">
                  • {selectedIds.size} seleccionado{selectedIds.size > 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                disabled={selectedIds.size === 0}
                onClick={() => alert('Exportar CSV - Por implementar')}
              >
                <Download className="mr-2" size={16} />
                Exportar CSV
              </Button>
              <Button
                onClick={handleGeneratePDF}
                disabled={selectedIds.size === 0}
              >
                <FileText className="mr-2" size={16} />
                Generar PDF ({selectedIds.size > 0 ? selectedIds.size : 'todos'})
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ========== TABLE VIEW ==========

interface ProductTableProps {
  products: any[];
  selectedIds: Set<string>;
  onSelectProduct: (id: string) => void;
}

function ProductTable({ products, selectedIds, onSelectProduct }: ProductTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 text-left">
                <span className="sr-only">Seleccionar</span>
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                Imagen
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                Nombre
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                Precio
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                Plataforma
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {products.map((product) => (
              <tr
                key={product.id}
                className={`hover:bg-slate-50 transition-colors ${
                  selectedIds.has(product.id) ? 'bg-sky-50' : ''
                }`}
              >
                <td className="px-4 py-3">
                  <button
                    onClick={() => onSelectProduct(product.id)}
                    className="text-slate-600 hover:text-slate-900"
                  >
                    {selectedIds.has(product.id) ? (
                      <CheckSquare className="text-sky-600" size={20} />
                    ) : (
                      <Square size={20} />
                    )}
                  </button>
                </td>
                <td className="px-4 py-3">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-12 h-12 object-cover rounded-lg border border-slate-200"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200">
                      <FileText className="text-slate-400" size={20} />
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{product.title}</p>
                  {product.shortDescription && (
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {product.shortDescription}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="font-semibold text-slate-900">
                    {product.currency} {product.price}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className="capitalize">
                    {product.platform}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ========== GRID VIEW ==========

interface ProductGridProps {
  products: any[];
  selectedIds: Set<string>;
  onSelectProduct: (id: string) => void;
}

function ProductGrid({ products, selectedIds, onSelectProduct }: ProductGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {products.map((product) => (
        <div
          key={product.id}
          className={`bg-white rounded-xl border-2 overflow-hidden transition-all ${
            selectedIds.has(product.id)
              ? 'border-sky-500 shadow-lg'
              : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="relative">
            <button
              onClick={() => onSelectProduct(product.id)}
              className="absolute top-2 right-2 z-10 bg-white rounded-lg p-2 shadow-md hover:scale-110 transition-transform"
            >
              {selectedIds.has(product.id) ? (
                <CheckSquare className="text-sky-600" size={20} />
              ) : (
                <Square className="text-slate-400" size={20} />
              )}
            </button>
            {product.image ? (
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-48 object-cover"
              />
            ) : (
              <div className="w-full h-48 bg-slate-100 flex items-center justify-center">
                <FileText className="text-slate-400" size={48} />
              </div>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-slate-900 mb-1 line-clamp-2">
              {product.title}
            </h3>
            <p className="text-lg font-bold text-sky-600 mb-2">
              {product.currency} {product.price}
            </p>
            <Badge variant="outline" className="capitalize text-xs">
              {product.platform}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  );
}

// Wrapper with Suspense boundary
export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-100 flex items-center justify-center">
          <div className="text-center">
            <RefreshCw className="animate-spin mx-auto mb-4 text-sky-600" size={48} />
            <p className="text-slate-600">Cargando productos...</p>
          </div>
        </div>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
