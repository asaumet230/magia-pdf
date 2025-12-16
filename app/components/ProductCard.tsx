'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ExternalLink, ImageOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/app/types/product';

interface ProductCardProps {
  product: Product;
}

// Single Responsibility: Solo renderiza una tarjeta de producto
export function ProductCard({ product }: ProductCardProps) {
  const formattedPrice = formatPrice(product.price, product.currency);

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <CardContent className="p-0">
        <div className="flex gap-4 p-4">
          <ProductImage src={product.image} alt={product.title} />

          <div className="flex-1 min-w-0">
            <ProductHeader title={product.title} url={product.url} />
            <ProductPrice price={formattedPrice} />
            {product.description && <ProductDescription text={product.description} />}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [imageError, setImageError] = useState(false);

  if (imageError || !src || src === '/placeholder.png') {
    return (
      <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-md flex items-center justify-center">
        <ImageOff className="w-8 h-8 text-gray-400" />
      </div>
    );
  }

  return (
    <div className="relative w-24 h-24 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes="96px"
        onError={() => setImageError(true)}
        unoptimized
      />
    </div>
  );
}

function ProductHeader({ title, url }: { title: string; url: string }) {
  return (
    <div className="flex items-start justify-between gap-2 mb-2">
      <h3 className="font-semibold text-lg line-clamp-2 flex-1">{title}</h3>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:text-blue-800 flex-shrink-0"
        aria-label="Ver producto"
      >
        <ExternalLink size={18} />
      </a>
    </div>
  );
}

function ProductPrice({ price }: { price: string }) {
  return (
    <Badge variant="secondary" className="mb-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
      {price}
    </Badge>
  );
}

function ProductDescription({ text }: { text: string }) {
  return <p className="text-sm text-gray-600 line-clamp-2">{text}</p>;
}

function formatPrice(price: string, currency?: string): string {
  const numericPrice = parseFloat(price);
  if (isNaN(numericPrice)) return price;

  const currencySymbol = getCurrencySymbol(currency);
  return `${currencySymbol}${numericPrice.toFixed(2)}`;
}

function getCurrencySymbol(currency?: string): string {
  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
  };
  return symbols[currency || 'USD'] || '$';
}
