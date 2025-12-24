'use client';

import { Eye, Package } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ParsedProduct } from '@/lib/parsers/interfaces/IFileParser';

interface ProductPreviewProps {
  products: ParsedProduct[];
  limit?: number;
  className?: string;
}

export function ProductPreview({ products, limit = 10, className }: ProductPreviewProps) {
  const displayProducts = products.slice(0, limit);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
          <Eye className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Vista previa de productos</h3>
          <p className="text-sm text-slate-600">
            Mostrando {displayProducts.length} de {products.length} productos
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                  SKU
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                  Nombre
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-700 uppercase">
                  Precio
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase">
                  Descripción
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {displayProducts.map((product, index) => (
                <tr key={index} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <span className="text-sm font-mono font-medium text-slate-900">
                      {product.sku}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-700">{product.name}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="text-sm font-semibold text-slate-900">
                      {product.currency || '$'} {product.price.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-slate-600 truncate max-w-xs inline-block">
                      {product.description || '-'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Info */}
      {products.length > limit && (
        <div className="flex items-center justify-center gap-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
          <Package className="w-5 h-5 text-slate-600" />
          <p className="text-sm text-slate-700">
            Y <strong>{products.length - limit}</strong> productos más...
          </p>
        </div>
      )}
    </div>
  );
}
