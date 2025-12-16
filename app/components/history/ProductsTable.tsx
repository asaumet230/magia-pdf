'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ExternalLink, ImageOff, Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { searchProducts, getSessions, getProductsBySession } from '@/app/actions/database-actions';
import { Pagination } from '../Pagination';
import { ProductDetails } from './ProductDetails';

export function ProductsTable() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadProducts(currentPage, searchQuery);
  }, [currentPage]);

  const loadProducts = async (page: number, query: string = '') => {
    setLoading(true);

    if (query.trim()) {
      const data = await searchProducts(query, page);
      setProducts(data.products);
      setTotalPages(data.totalPages);
    } else {
      // Si no hay búsqueda, cargamos productos de la última sesión
      const sessionsData = await getSessions(1);
      if (sessionsData.sessions.length > 0) {
        const latestSession = sessionsData.sessions[0];
        const data = await getProductsBySession(latestSession.id, page);
        setProducts(data.products);
        setTotalPages(data.totalPages);
      } else {
        setProducts([]);
        setTotalPages(0);
      }
    }

    setLoading(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
    loadProducts(1, query);
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (products.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <SearchInput onSearch={handleSearch} searchQuery={searchQuery} />

      {/* Products Grid/Table */}
      <div className="space-y-3">
        {products.map((product) => (
          <ProductRow key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}

function ProductRow({ product }: any) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="border border-slate-200 rounded-2xl p-5 hover:shadow-[0_12px_50px_rgba(59,130,246,0.08)] transition-shadow bg-white/95">
      <div className="flex gap-4">
        {/* Image */}
        <div className="w-20 h-20 flex-shrink-0 bg-slate-100 rounded-md overflow-hidden">
          {!imageError && product.image ? (
            <Image
              src={product.image}
              alt={product.title}
              width={80}
              height={80}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
              unoptimized
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageOff className="w-8 h-8 text-slate-400" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-lg line-clamp-2 flex-1">
              {product.title}
            </h3>
            <a
              href={product.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-700 hover:text-sky-800 flex-shrink-0"
            >
              <ExternalLink size={18} />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge className="bg-gradient-to-r from-sky-500 to-blue-600 text-white">
              {product.currency} {product.price}
            </Badge>
            <Badge variant="outline" className="capitalize border-slate-200 text-slate-700">
              {product.platform}
            </Badge>
          </div>

          {product.description && (
            <p className="text-sm text-slate-600 line-clamp-2">
              {product.description}
            </p>
          )}

          <p className="text-xs text-slate-500 mt-2">
            Guardado: {new Date(product.createdAt).toLocaleString('es-ES')}
          </p>
        </div>
      </div>

      {/* Detalles extendidos */}
      <ProductDetails product={product} />
    </div>
  );
}

function SearchInput({ onSearch, searchQuery }: { onSearch: (query: string) => void; searchQuery: string }) {
  const [query, setQuery] = useState(searchQuery);

  const handleSearch = () => {
    onSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Input
          type="text"
          placeholder="Buscar productos por nombre..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyPress={handleKeyPress}
          className="pr-10"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X size={16} />
          </button>
        )}
      </div>
      <Button onClick={handleSearch} className="gap-2 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white">
        <Search size={16} />
        Buscar
      </Button>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="border border-slate-200 rounded-2xl p-5 animate-pulse bg-white/80">
          <div className="flex gap-4">
            <div className="w-20 h-20 bg-slate-200 rounded-md"></div>
            <div className="flex-1">
              <div className="h-6 bg-slate-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-slate-200 rounded w-1/4 mb-2"></div>
              <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <ImageOff className="w-16 h-16 mx-auto text-slate-300 mb-4" />
      <h3 className="text-lg font-semibold text-slate-800 mb-2">
        No se encontraron productos
      </h3>
      <p className="text-slate-600">
        Scrapea una tienda o intenta con otra búsqueda
      </p>
    </div>
  );
}
