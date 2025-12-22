import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink, ImageOff, MoreVertical, Pencil, Trash2 } from 'lucide-react';

import { Badge, Card, CardContent } from '@/components/ui';
import { CatalogProduct } from '@/app/actions/catalog-actions';
import { formatPrice } from '@/helpers/catalog';

interface CatalogProductCardProps {
  product: CatalogProduct;
  onEdit?: (productId: string) => void;
  onDelete?: (productId: string) => void;
}

export function CatalogProductCard({
  product,
  onEdit,
  onDelete,
}: CatalogProductCardProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const categories = extractNames(product.categories);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  return (
    <Card className="overflow-hidden border border-slate-200 bg-white/95 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
      <CardContent className="p-0">
        <div className="relative aspect-[4/3] bg-slate-100">
          <div ref={menuRef} className="absolute right-2 top-1 z-10">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-500 shadow-sm hover:bg-slate-50 hover:text-slate-700"
              aria-label="Opciones"
            >
              <MoreVertical size={16} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 rounded-xl border border-slate-200 bg-white shadow-lg shadow-slate-200/70">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit?.(product.id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  <Pencil size={16} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete?.(product.id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Eliminar
                </button>
              </div>
            )}
          </div>
          {product.image ? (
            <Image
              src={product.image}
              alt={product.title}
              fill
              className="object-cover"
              sizes="(min-width: 1280px) 240px, (min-width: 768px) 33vw, 100vw"
              unoptimized
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center">
              <ImageOff className="w-10 h-10 text-slate-300" />
            </div>
          )}
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 line-clamp-2">
              {product.title}
            </h3>
            {product.productUrl ? (
              <a
                href={product.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-600 hover:text-sky-700"
              >
                <ExternalLink size={16} />
              </a>
            ) : null}
          </div>

          <Badge className="border border-sky-100 bg-sky-50 text-sky-600 font-semibold">
            {formatPrice(product.price, product.currency)}
          </Badge>

          {product.sku ? (
            <div className="text-xs text-slate-500">SKU: {product.sku}</div>
          ) : null}

          {categories.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 4).map((category) => (
                <span
                  key={`${product.id}-cat-${category}`}
                  className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-500"
                >
                  {category}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

const extractNames = (items?: Array<{ name?: string | null }> | null): string[] => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => (item?.name ? String(item.name).trim() : ''))
    .filter((name): name is string => Boolean(name));
};
