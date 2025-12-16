'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronDown, ChevronUp, Package, Tag, Layers, ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ProductDetailsProps {
  product: any;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const [showDetails, setShowDetails] = useState(false);

  const hasExtendedInfo =
    (product.images && product.images.length > 1) ||
    (product.variations && product.variations.length > 0) ||
    (product.attributes && product.attributes.length > 0) ||
    (product.categories && product.categories.length > 0) ||
    (product.tags && product.tags.length > 0);

  if (!hasExtendedInfo) {
    return null;
  }

  return (
    <div className="mt-3 border-t pt-3">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowDetails(!showDetails)}
        className="w-full justify-between text-sm text-gray-600 hover:text-gray-900"
      >
        <span>Más información del producto</span>
        {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </Button>

      {showDetails && (
        <div className="mt-4 space-y-4">
          {/* Galería de imágenes */}
          {product.images && product.images.length > 1 && (
            <ImageGallery images={product.images} />
          )}

          {/* Variaciones */}
          {product.variations && product.variations.length > 0 && (
            <VariationsList variations={product.variations} />
          )}

          {/* Atributos */}
          {product.attributes && product.attributes.length > 0 && (
            <AttributesList attributes={product.attributes} />
          )}

          {/* Categorías */}
          {product.categories && product.categories.length > 0 && (
            <CategoriesList categories={product.categories} />
          )}

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <TagsList tags={product.tags} />
          )}

          {/* Stock y SKU */}
          <ProductMeta product={product} />
        </div>
      )}
    </div>
  );
}

function ImageGallery({ images }: { images: any[] }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <ImageIcon size={16} className="text-gray-600" />
        <h4 className="font-semibold text-sm">Galería ({images.length} imágenes)</h4>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {images.slice(0, 8).map((img, index) => (
          <div
            key={index}
            className="relative aspect-square bg-gray-100 rounded-md overflow-hidden"
          >
            <Image
              src={img.src}
              alt={img.alt || `Imagen ${index + 1}`}
              fill
              className="object-cover"
              sizes="100px"
              unoptimized
            />
          </div>
        ))}
      </div>
      {images.length > 8 && (
        <p className="text-xs text-gray-500 mt-2">
          +{images.length - 8} imágenes más
        </p>
      )}
    </div>
  );
}

function VariationsList({ variations }: { variations: any[] }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Layers size={16} className="text-gray-600" />
        <h4 className="font-semibold text-sm">
          Variaciones ({variations.length})
        </h4>
      </div>
      <div className="space-y-2">
        {variations.slice(0, 5).map((variation, index) => (
          <div
            key={index}
            className="p-3 bg-gray-50 rounded-md border border-gray-200"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                {/* Atributos de la variación */}
                {variation.attributes && variation.attributes.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {variation.attributes.map((attr: any, i: number) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {attr.name}: {attr.option}
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Precio y stock */}
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-semibold text-blue-600">
                    ${variation.price}
                  </span>
                  {variation.stock !== null && (
                    <span className="text-gray-600">
                      Stock: {variation.stock}
                    </span>
                  )}
                  {variation.sku && (
                    <span className="text-gray-500 text-xs">
                      SKU: {variation.sku}
                    </span>
                  )}
                </div>
              </div>

              {/* Imagen de la variación */}
              {variation.image && (
                <div className="relative w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                  <Image
                    src={variation.image.src}
                    alt={variation.image.alt || 'Variación'}
                    fill
                    className="object-cover"
                    sizes="64px"
                    unoptimized
                  />
                </div>
              )}
            </div>
          </div>
        ))}
        {variations.length > 5 && (
          <p className="text-xs text-gray-500 text-center">
            +{variations.length - 5} variaciones más
          </p>
        )}
      </div>
    </div>
  );
}

function AttributesList({ attributes }: { attributes: any[] }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Package size={16} className="text-gray-600" />
        <h4 className="font-semibold text-sm">Atributos</h4>
      </div>
      <div className="flex flex-wrap gap-2">
        {attributes.map((attr, index) => (
          <div key={index} className="p-2 bg-gray-50 rounded-md border border-gray-200">
            <p className="text-xs font-semibold text-gray-700 mb-1">{attr.name}</p>
            <div className="flex flex-wrap gap-1">
              {attr.options.map((option: string, i: number) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {option}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CategoriesList({ categories }: { categories: any[] }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Tag size={16} className="text-gray-600" />
        <h4 className="font-semibold text-sm">Categorías</h4>
      </div>
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Badge key={cat.id} className="bg-blue-100 text-blue-800 hover:bg-blue-200">
            {cat.name}
          </Badge>
        ))}
      </div>
    </div>
  );
}

function TagsList({ tags }: { tags: any[] }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <Tag size={16} className="text-gray-600" />
        <h4 className="font-semibold text-sm">Tags</h4>
      </div>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Badge key={tag.id} variant="outline" className="text-xs">
            #{tag.name}
          </Badge>
        ))}
      </div>
    </div>
  );
}

function ProductMeta({ product }: { product: any }) {
  const hasInfo =
    product.sku || product.stock !== undefined || product.stockStatus;

  if (!hasInfo) return null;

  return (
    <div className="p-3 bg-gray-50 rounded-md border border-gray-200">
      <h4 className="font-semibold text-sm mb-2">Información del producto</h4>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {product.sku && (
          <div>
            <span className="text-gray-600">SKU:</span>{' '}
            <span className="font-mono">{product.sku}</span>
          </div>
        )}
        {product.stock !== null && product.stock !== undefined && (
          <div>
            <span className="text-gray-600">Stock:</span>{' '}
            <span className="font-semibold">{product.stock}</span>
          </div>
        )}
        {product.stockStatus && (
          <div>
            <span className="text-gray-600">Estado:</span>{' '}
            <Badge
              variant={
                product.stockStatus === 'in_stock' ? 'default' : 'destructive'
              }
              className="text-xs"
            >
              {product.stockStatus === 'in_stock' ? 'En stock' : 'Agotado'}
            </Badge>
          </div>
        )}
        {product.onSale && (
          <div>
            <Badge variant="destructive" className="text-xs">
              ¡EN OFERTA!
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
}
