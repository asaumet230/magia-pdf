'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Search,
  Filter,
  Plus,
  Eye,
  FileText,
  Edit2,
  Trash2,
  RefreshCw,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';
import { CatalogSourceCard, CatalogSource } from '@/components/catalog';
import { Button } from '@/components/ui';
import {
  getAllCatalogs,
  updateCatalogName,
  deleteCatalog,
  syncCatalog,
} from '@/app/actions/catalog-management';

type PlatformFilter = 'all' | 'shopify' | 'woocommerce' | 'csv';
type SortOption = 'recent' | 'name' | 'products';

export default function CatalogsPage() {

  const router = useRouter();
  const [catalogs, setCatalogs] = useState<CatalogSource[]>([]);
  const [filteredCatalogs, setFilteredCatalogs] = useState<CatalogSource[]>([]);

  const [searchQuery, setSearchQuery] = useState('');

  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const [isLoading, setIsLoading] = useState(true);
  const [editingCatalog, setEditingCatalog] = useState<CatalogSource | null>(null);
  const [deletingCatalog, setDeletingCatalog] = useState<CatalogSource | null>(null);

  useEffect(() => {
    loadCatalogs();
  }, []);

  useEffect(() => {
    filterAndSortCatalogs();
  }, [catalogs, searchQuery, platformFilter, sortBy]);

  const loadCatalogs = async () => {
    setIsLoading(true);
    const data = await getAllCatalogs({ includeArchived: false });
    setCatalogs(data);
    setIsLoading(false);
  };

  const filterAndSortCatalogs = () => {
    let filtered = [...catalogs];

    // Aplicar búsqueda
    if (searchQuery) {
      filtered = filtered.filter(
        (catalog) =>
          catalog.catalogName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          catalog.url.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Aplicar filtro de plataforma
    if (platformFilter !== 'all') {
      filtered = filtered.filter((catalog) => catalog.platform === platformFilter);
    }

    // Aplicar ordenamiento
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return new Date(b.lastSync).getTime() - new Date(a.lastSync).getTime();
        case 'name':
          return a.catalogName.localeCompare(b.catalogName);
        case 'products':
          return b.totalProducts - a.totalProducts;
        default:
          return 0;
      }
    });

    setFilteredCatalogs(filtered);
  };

  const handleViewProducts = (catalogId: string) => {
    router.push(`/products?catalogId=${catalogId}`);
  };

  const handleGeneratePDF = (catalogId: string) => {
    localStorage.setItem('selectedCatalogId', catalogId);
    router.push('/catalog');
  };

  const handleSync = async (catalogId: string) => {
    try {
      const result = await syncCatalog(catalogId);
      if (result.success) {
        await loadCatalogs();
        alert('Catálogo sincronizado exitosamente');
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error('Error syncing:', error);
      alert('Error al sincronizar el catálogo');
    }
  };

  const handleVisitStore = (url: string) => {
    const fullUrl = url.startsWith('http') ? url : `https://${url}`;
    window.open(fullUrl, '_blank');
  };

  const handleEdit = (catalog: CatalogSource) => {
    setEditingCatalog(catalog);
  };

  const handleDelete = (catalog: CatalogSource) => {
    setDeletingCatalog(catalog);
  };

  const confirmEdit = async (newName: string) => {
    if (!editingCatalog) return;

    try {
      const result = await updateCatalogName(editingCatalog.id, newName);
      if (result.success) {
        await loadCatalogs();
        setEditingCatalog(null);
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error('Error updating name:', error);
      alert('Error al actualizar el nombre');
    }
  };

  const confirmDelete = async () => {
    if (!deletingCatalog) return;

    try {
      const result = await deleteCatalog(deletingCatalog.id);
      if (result.success) {
        await loadCatalogs();
        setDeletingCatalog(null);
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      console.error('Error deleting:', error);
      alert('Error al eliminar el catálogo');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto mb-4 text-sky-600" size={48} />
          <p className="text-slate-600">Cargando catálogos...</p>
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

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                Todos los Catálogos
              </h1>
              <p className="text-slate-600">
                Gestiona todos tus catálogos de productos
              </p>
            </div>
            <Button onClick={() => alert('Crear nuevo - Por implementar')}>
              <Plus className="mr-2" size={16} />
              Nuevo catálogo
            </Button>
          </div>
        </div>

        {/* Filters and Search */}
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
                placeholder="Buscar por nombre o URL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-slate-600" />
              <span className="text-sm font-medium text-slate-700">Filtros:</span>
            </div>

            <div className="flex gap-2">
              <FilterButton
                label="Todos"
                active={platformFilter === 'all'}
                onClick={() => setPlatformFilter('all')}
                count={catalogs.length}
              />
              <FilterButton
                label="Shopify"
                active={platformFilter === 'shopify'}
                onClick={() => setPlatformFilter('shopify')}
                count={catalogs.filter((c) => c.platform === 'shopify').length}
              />
              <FilterButton
                label="WooCommerce"
                active={platformFilter === 'woocommerce'}
                onClick={() => setPlatformFilter('woocommerce')}
                count={catalogs.filter((c) => c.platform === 'woocommerce').length}
              />
              <FilterButton
                label="CSV"
                active={platformFilter === 'csv'}
                onClick={() => setPlatformFilter('csv')}
                count={catalogs.filter((c) => c.platform === 'csv').length}
              />
            </div>

            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-slate-600">Ordenar:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-1 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="recent">Más recientes</option>
                <option value="name">Nombre A-Z</option>
                <option value="products">Más productos</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className="mb-4">
          <p className="text-sm text-slate-600">
            Mostrando {filteredCatalogs.length} de {catalogs.length} catálogos
          </p>
        </div>

        {/* Catalogs List */}
        {filteredCatalogs.length > 0 ? (
          <div className="space-y-4">
            {filteredCatalogs.map((catalog) => (
              <CatalogSourceCard
                key={catalog.id}
                catalog={catalog}
                onViewProducts={handleViewProducts}
                onGeneratePDF={handleGeneratePDF}
                onSync={handleSync}
                onVisitStore={handleVisitStore}
                onMore={() => handleEdit(catalog)}
              />
            ))}
          </div>
        ) : (
          <EmptyState searchQuery={searchQuery} platformFilter={platformFilter} />
        )}

        {/* Edit Modal */}
        {editingCatalog && (
          <EditCatalogModal
            catalog={editingCatalog}
            onSave={confirmEdit}
            onCancel={() => setEditingCatalog(null)}
            onDelete={() => {
              setDeletingCatalog(editingCatalog);
              setEditingCatalog(null);
            }}
          />
        )}

        {/* Delete Confirmation Modal */}
        {deletingCatalog && (
          <DeleteConfirmationModal
            catalog={deletingCatalog}
            onConfirm={confirmDelete}
            onCancel={() => setDeletingCatalog(null)}
          />
        )}
      </div>
    </div>
  );
}

// ========== HELPER COMPONENTS ==========

interface FilterButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  count: number;
}

function FilterButton({ label, active, onClick, count }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${active
        ? 'bg-sky-100 text-sky-700 border border-sky-200'
        : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
        }`}
    >
      {label} ({count})
    </button>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  platformFilter: PlatformFilter;
}

function EmptyState({ searchQuery, platformFilter }: EmptyStateProps) {
  const hasFilters = searchQuery || platformFilter !== 'all';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
      <FileText className="mx-auto mb-4 text-slate-300" size={64} />
      <h3 className="text-xl font-semibold text-slate-900 mb-2">
        {hasFilters ? 'No se encontraron catálogos' : 'Aún no tienes catálogos'}
      </h3>
      <p className="text-slate-600 mb-6">
        {hasFilters
          ? 'Intenta ajustar los filtros o la búsqueda'
          : 'Crea tu primer catálogo para comenzar'}
      </p>
      {hasFilters ? (
        <Button variant="outline" onClick={() => window.location.reload()}>
          Limpiar filtros
        </Button>
      ) : (
        <Button onClick={() => alert('Crear nuevo - Por implementar')}>
          <Plus className="mr-2" size={16} />
          Crear catálogo
        </Button>
      )}
    </div>
  );
}

interface EditCatalogModalProps {
  catalog: CatalogSource;
  onSave: (newName: string) => void;
  onCancel: () => void;
  onDelete: () => void;
}

function EditCatalogModal({ catalog, onSave, onCancel, onDelete }: EditCatalogModalProps) {
  const [name, setName] = useState(catalog.catalogName);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">
          Editar Catálogo
        </h2>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Nombre del catálogo
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            placeholder="Ej: Catálogo Verano 2025"
          />
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            onClick={() => onSave(name)}
            className="flex-1"
            disabled={!name.trim() || name === catalog.catalogName}
          >
            <Check className="mr-2" size={16} />
            Guardar
          </Button>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-200">
          <Button
            variant="outline"
            onClick={onDelete}
            className="w-full text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
          >
            <Trash2 className="mr-2" size={16} />
            Eliminar catálogo
          </Button>
        </div>
      </div>
    </div>
  );
}

interface DeleteConfirmationModalProps {
  catalog: CatalogSource;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirmationModal({
  catalog,
  onConfirm,
  onCancel,
}: DeleteConfirmationModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
            <AlertCircle className="text-red-600" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              ¿Eliminar catálogo?
            </h2>
          </div>
        </div>

        <p className="text-slate-600 mb-2">
          Estás a punto de eliminar el catálogo:
        </p>
        <p className="font-semibold text-slate-900 mb-4">
          &quot;{catalog.catalogName}&quot;
        </p>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-red-800">
            <strong>Advertencia:</strong> Esta acción eliminará permanentemente:
          </p>
          <ul className="text-sm text-red-700 mt-2 space-y-1">
            <li>• {catalog.totalProducts} productos</li>
            <li>• Todas las imágenes asociadas</li>
            <li>• El historial de sincronización</li>
          </ul>
          <p className="text-sm text-red-800 mt-2 font-semibold">
            Esta acción no se puede deshacer.
          </p>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            onClick={onConfirm}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white"
          >
            <Trash2 className="mr-2" size={16} />
            Sí, eliminar
          </Button>
        </div>
      </div>
    </div>
  );
}
