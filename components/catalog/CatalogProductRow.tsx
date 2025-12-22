import Image from 'next/image';
import { ExternalLink, ImageOff, PackageCheck, Tag } from 'lucide-react';

import { Badge, Card, CardContent } from '@/components/ui';
import { CatalogProduct } from '@/app/actions/catalog-actions';
import { formatPrice, getStockLabel } from '@/helpers/catalog';

interface CatalogProductRowProps {
  product: CatalogProduct;
}

export function CatalogProductRow({ product }: CatalogProductRowProps) {
  const categories = extractNames(product.categories);
  const tags = extractNames(product.tags);
  const stockLabel = getStockLabel(product.stock, product.stockStatus);

  return (
    <Card className="overflow-hidden border border-slate-200 bg-white/95 shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
      <CardContent className="p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-start">
          <ProductImage src={product.image} alt={product.title} />

          <div className="flex-1 space-y-3">
            <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-slate-900">{product.title}</h3>
                {product.shortDescription || product.description ? (
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {product.shortDescription || product.description}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <Badge className="bg-linear-to-r from-sky-500 to-blue-600 text-white">
                  {formatPrice(product.price, product.currency)}
                </Badge>
                {product.productUrl ? (
                  <a
                    href={product.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-sky-600 hover:text-sky-700"
                  >
                    <ExternalLink size={16} />
                    Ver producto
                  </a>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
                <PackageCheck size={14} />
                {stockLabel}
              </span>
              {product.sku ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
                  SKU: {product.sku}
                </span>
              ) : null}
              {product.platform ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 uppercase">
                  {product.platform}
                </span>
              ) : null}
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <Tag size={14} className="text-slate-400" />
                {categories.slice(0, 6).map((category) => (
                  <span
                    key={`${product.id}-cat-${category}`}
                    className="rounded-full border border-slate-200 bg-white px-3 py-1"
                  >
                    {category}
                  </span>
                ))}
              </div>
            )}

            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                {tags.slice(0, 6).map((tag) => (
                  <span
                    key={`${product.id}-tag-${tag}`}
                    className="rounded-full border border-slate-100 bg-slate-50 px-3 py-1"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductImage({ src, alt }: { src: string | null; alt: string }) {
  if (!src || src === '/placeholder.png') {
    return (
      <div className="w-24 h-24 shrink-0 rounded-2xl bg-slate-100 flex items-center justify-center">
        <ImageOff className="w-8 h-8 text-slate-400" />
      </div>
    );
  }

  return (
    <div className="relative w-24 h-24 shrink-0 overflow-hidden rounded-2xl bg-slate-100">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes="96px"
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
