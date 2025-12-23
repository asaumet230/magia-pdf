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
  Home,
  FolderOpen,
  Package,
  FolderTree,
  Images,
} from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import { CatalogSourceCard, CatalogSource } from '@/components/catalog';
import { Button } from '@/components/ui';
import { Pagination } from '@/components/shared';
import {
  getAllCatalogs,
  updateCatalogName,
  deleteCatalog,
  syncCatalog,
} from '@/app/actions/catalog-management';

type PlatformFilter = 'all' | 'shopify' | 'woocommerce' | 'csv';
type SortOption = 'recent' | 'name' | 'products';

const PAGE_SIZE = 10;

export default function CatalogsPage() {

  const router = useRouter();
  const [catalogs, setCatalogs] = useState<CatalogSource[]>([]);
  const [filteredCatalogs, setFilteredCatalogs] = useState<CatalogSource[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [searchQuery, setSearchQuery] = useState('');

  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const [isLoading, setIsLoading] = useState(true);
  const [editingCatalog, setEditingCatalog] = useState<CatalogSource | null>(null);

  useEffect(() => {
    loadCatalogs();
  }, []);

  useEffect(() => {
    filterAndSortCatalogs();
  }, [catalogs, searchQuery, platformFilter, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, platformFilter, sortBy]);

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

  const totalPages = Math.max(1, Math.ceil(filteredCatalogs.length / PAGE_SIZE));
  const paginatedCatalogs = filteredCatalogs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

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

  const handleDelete = async (catalog: CatalogSource) => {
    // Verificar si es un catálogo conectado (Shopify o WooCommerce)
    const isConnectedCatalog = catalog.platform === 'shopify' || catalog.platform === 'woocommerce';

    if (isConnectedCatalog && catalog.status === 'connected') {
      // No permitir eliminar si está conectado
      await Swal.fire({
        icon: 'warning',
        title: 'No se puede eliminar',
        html: `
          <p class="text-slate-700 mb-3">
            No puedes eliminar este catálogo mientras la tienda esté conectada.
          </p>
          <p class="text-slate-600 text-sm">
            <strong>Para eliminar este catálogo:</strong><br>
            Primero debes desconectar tu tienda de ${catalog.platform === 'shopify' ? 'Shopify' : 'WooCommerce'}
            desde la página de configuración.
          </p>
        `,
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#0ea5e9',
      });
      return;
    }

    // Mostrar confirmación de eliminación
    const result = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar catálogo?',
      html: `
        <p class="text-slate-700 mb-3">
          Estás a punto de eliminar el catálogo <strong>"${catalog.catalogName}"</strong>
        </p>
        <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p class="text-sm text-red-800 font-semibold mb-2">
            ⚠️ Esta operación es irreversible
          </p>
          <p class="text-sm text-red-700">
            Se eliminarán permanentemente:
          </p>
          <ul class="text-sm text-red-700 mt-2 text-left list-disc list-inside">
            <li>${catalog.totalProducts} productos</li>
            <li>${catalog.totalImages} imágenes</li>
            <li>${catalog.totalCategories} categorías</li>
            <li>Todo el historial de sincronización</li>
          </ul>
        </div>
        <p class="text-slate-600 text-sm">
          Esta acción no se puede deshacer. ¿Estás seguro de continuar?
        </p>
      `,
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      await confirmDelete(catalog);
    }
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

  const confirmDelete = async (catalog: CatalogSource) => {
    try {
      const result = await deleteCatalog(catalog.id);
      if (result.success) {
        await Swal.fire({
          icon: 'success',
          title: '¡Catálogo eliminado!',
          text: 'El catálogo ha sido eliminado exitosamente.',
          confirmButtonText: 'Aceptar',
          confirmButtonColor: '#0ea5e9',
          timer: 2000,
          timerProgressBar: true,
        });
        await loadCatalogs();
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Error al eliminar',
          text: result.error || 'No se pudo eliminar el catálogo',
          confirmButtonText: 'Aceptar',
          confirmButtonColor: '#0ea5e9',
        });
      }
    } catch (error) {
      console.error('Error deleting:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Ocurrió un error al eliminar el catálogo',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: '#0ea5e9',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 relative flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />
        <div className="relative z-10 text-center">
          <RefreshCw className="animate-spin mx-auto mb-4 text-sky-600" size={48} />
          <p className="text-slate-600">Cargando catálogos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.16),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_28%),radial-gradient(circle_at_50%_65%,rgba(59,130,246,0.14),transparent_30%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-size-[140px_140px]" />

      <div className="relative z-10 container mx-auto px-4 py-10 max-w-7xl space-y-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-200 bg-white/95 shadow-[0_22px_60px_rgba(15,23,42,0.14)] overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100/50 px-6 md:px-8 py-6 border-b border-slate-200">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex flex-col gap-3 flex-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-500 to-sky-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-sky-200">
                    <FolderOpen className="w-6 h-6 text-white" />
                  </div>
                  <h1 className="text-2xl md:text-3xl font-semibold text-slate-900">
                    Todos los catálogos
                  </h1>
                </div>
                <p className="text-slate-600">
                  Gestiona todos tus catálogos de productos en un solo lugar
                </p>
              </div>

              {/* Action Button - Right Side */}
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => router.push('/')}
                  className="gap-2 bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200"
                >
                  <Home size={18} />
                  Volver al inicio
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="px-6 md:px-8 py-6">
            <div className="grid grid-cols-3 gap-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-sky-100 flex items-center justify-center">
                  <FolderTree className="w-6 h-6 text-sky-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">{catalogs.length}</div>
                  <div className="text-base font-bold text-slate-700">
                    {catalogs.length === 1 ? 'Catálogo' : 'Catálogos'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center">
                  <Package className="w-6 h-6 text-violet-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">
                    {catalogs.reduce((sum, cat) => sum + (cat.totalProducts || 0), 0)}
                  </div>
                  <div className="text-base font-bold text-slate-700">Productos totales</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <Images className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">
                    {catalogs.reduce((sum, cat) => sum + (cat.totalImages || 0), 0)}
                  </div>
                  <div className="text-base font-bold text-slate-700">Imágenes totales</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white/95 rounded-3xl border border-slate-200 shadow-[0_22px_60px_rgba(15,23,42,0.14)] p-6 md:p-7">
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
                className="w-full pl-10 pr-4 h-12 border border-slate-300 rounded-xl bg-slate-50 text-base focus:outline-none focus:ring-0 focus-visible:border-sky-300"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-slate-600" />
              <span className="text-sm font-medium text-slate-700">Filtros:</span>
            </div>

            <div className="flex gap-2 flex-wrap">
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
                className="px-3 py-2 border border-slate-300 rounded-xl text-sm bg-slate-50 focus:outline-none focus-visible:border-sky-300"
              >
                <option value="recent">Más recientes</option>
                <option value="name">Nombre A-Z</option>
                <option value="products">Más productos</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-semibold">
            Página {currentPage} de {totalPages} total
          </span>
        </div>

        {/* Catalogs List */}
        {paginatedCatalogs.length > 0 ? (
          <div className="space-y-4">
            {paginatedCatalogs.map((catalog) => (
              <CatalogSourceCard
                key={catalog.id}
                catalog={catalog}
                onViewProducts={(catalogId) => router.push(`/catalog/${catalogId}`)}
                onGeneratePDF={handleGeneratePDF}
                onSync={handleSync}
                onVisitStore={handleVisitStore}
                onMore={() => handleEdit(catalog)}
                onDelete={() => handleDelete(catalog)}
              />
            ))}
          </div>
        ) : (
          <EmptyState searchQuery={searchQuery} platformFilter={platformFilter} />
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />

        {/* Edit Modal */}
        {editingCatalog && (
          <EditCatalogModal
            catalog={editingCatalog}
            onSave={confirmEdit}
            onCancel={() => setEditingCatalog(null)}
            onDelete={() => {
              const catalog = editingCatalog;
              setEditingCatalog(null);
              handleDelete(catalog);
            }}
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
      className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
        active
          ? 'bg-sky-50 text-sky-700 border-sky-200'
          : 'bg-slate-50 text-slate-500 border-slate-300 hover:bg-slate-100 hover:border-slate-400'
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
