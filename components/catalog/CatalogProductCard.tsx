import Image from 'next/image';
import { ExternalLink, ImageOff } from 'lucide-react';

import { Badge, Card, CardContent } from '@/components/ui';
import { CatalogProduct } from '@/app/actions/catalog-actions';
import { formatPrice } from '@/helpers/catalog';

interface CatalogProductCardProps {
  product: CatalogProduct;
}

export function CatalogProductCard({ product }: CatalogProductCardProps) {
  const categories = extractNames(product.categories);

  return (
    <Card className="overflow-hidden border border-slate-200 bg-white/95 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
      <CardContent className="p-0">
        <div className="relative aspect-[4/3] bg-slate-100">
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
