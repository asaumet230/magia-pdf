'use client';

import { useState, useMemo } from 'react';
import { Product } from '@/app/types/product';
import { ProductCard } from './ProductCard';
import { Pagination } from './Pagination';

interface ProductGridProps {
  products: Product[];
  itemsPerPage?: number;
}

// Single Responsibility: Muestra la grilla de productos con paginación
export function ProductGrid({ products, itemsPerPage = 12 }: ProductGridProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const paginatedData = usePagination(products, currentPage, itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    scrollToTop();
  };

  if (products.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-6">
      <ProductList products={paginatedData.items} />
      <Pagination
        currentPage={currentPage}
        totalPages={paginatedData.totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}

function ProductList({ products }: { products: Product[] }) {
  return (
    <div className="grid gap-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <p className="text-gray-500">No se encontraron productos</p>
    </div>
  );
}

function usePagination(items: Product[], currentPage: number, itemsPerPage: number) {
  return useMemo(() => {
    const totalPages = Math.ceil(items.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedItems = items.slice(startIndex, endIndex);

    return {
      items: paginatedItems,
      totalPages,
    };
  }, [items, currentPage, itemsPerPage]);
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
