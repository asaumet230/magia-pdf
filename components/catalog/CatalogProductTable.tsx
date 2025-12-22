import Image from 'next/image';
import { ExternalLink, ImageOff, Pencil, Trash2 } from 'lucide-react';

import { CatalogProduct } from '@/app/actions/catalog-actions';
import { formatPrice } from '@/helpers/catalog';

interface CatalogProductTableProps {
  products: CatalogProduct[];
}

export function CatalogProductTable({ products }: CatalogProductTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
      <table className="w-full text-left text-sm text-slate-600">
        <colgroup>
          <col style={{ width: '42%' }} />
          <col style={{ width: '16%' }} />
          <col style={{ width: '30%' }} />
          <col style={{ width: '12%' }} />
        </colgroup>
        <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3 font-semibold">Producto</th>
            <th className="px-4 py-3 font-semibold">Precio</th>
            <th className="px-4 py-3 font-semibold">Categorias</th>
            <th className="px-4 py-3 font-semibold text-right">Accion</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const categories = extractNames(product.categories);
            return (
              <tr key={product.id} className="border-t border-slate-200">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <ProductImage src={product.image} alt={product.title} />
                    <div className="space-y-1">
                      <p className="font-semibold text-slate-900 line-clamp-1">{product.title}</p>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        {product.sku ? <span>SKU: {product.sku}</span> : null}
                        {product.productUrl ? (
                          <a
                            href={product.productUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sky-600 hover:text-sky-700"
                          >
                            <ExternalLink size={14} />
                            Ver
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex rounded-full border border-sky-100 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-600">
                    {formatPrice(product.price, product.currency)}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-2">
                    {categories.length === 0 ? (
                      <span className="text-xs text-slate-400">Sin categoria</span>
                    ) : (
                      categories.slice(0, 3).map((category) => (
                        <span
                          key={`${product.id}-cat-${category}`}
                          className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-500"
                        >
                          {category}
                        </span>
                      ))
                    )}
                  </div>
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <Pencil size={14} />
                      Editar
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      <Trash2 size={14} />
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ProductImage({ src, alt }: { src: string | null; alt: string }) {
  if (!src || src === '/placeholder.png') {
    return (
      <div className="w-12 h-12 shrink-0 rounded-xl bg-slate-100 flex items-center justify-center">
        <ImageOff className="w-5 h-5 text-slate-400" />
      </div>
    );
  }

  return (
    <div className="relative w-12 h-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes="48px"
        unoptimized
      />
    </div>
  );
}

const extractNames = (items?: Array<{ name?: string | null }> | null): string[] => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => (item?.name ? String(item.name).trim() : ''))
    .filter((name): name is string => Boolean(name));
};
