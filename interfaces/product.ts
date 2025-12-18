export interface ProductImage {
  id?: number;
  src: string;
  alt?: string;
}

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
}

export interface ProductTag {
  id: number;
  name: string;
  slug: string;
}

export interface ProductAttribute {
  id?: number;
  name: string;
  options: string[];
  variation?: boolean;
}

export interface ProductVariation {
  id: number;
  sku?: string;
  price: string;
  regularPrice?: string;
  salePrice?: string;
  onSale?: boolean;
  stock?: number | null;
  stockStatus?: string;
  image?: ProductImage | null;
  attributes?: Array<{
    id?: number;
    name: string;
    option: string;
  }>;
}

export interface Product {
  id: string;
  title: string;
  price: string;
  currency?: string;

  // Imagen principal (backward compatibility)
  image: string;

  // Información extendida
  images?: ProductImage[];
  url: string;
  description?: string;
  shortDescription?: string;

  // Información de producto
  sku?: string;
  stock?: number | null;
  stockStatus?: string;

  // Categorización
  categories?: ProductCategory[];
  tags?: ProductTag[];

  // Variaciones y atributos
  variations?: ProductVariation[] | null;
  attributes?: ProductAttribute[];

  // Precios adicionales
  regularPrice?: string;
  salePrice?: string;
  onSale?: boolean;

  // Metadata adicional
  rawData?: any;
}

export interface ScrapeResult {
  success: boolean;
  products: Product[];
  error?: string;
  platform?: PlatformType;
  totalFound: number;
}

export type PlatformType = 'shopify' | 'woocommerce' | 'unknown';

export interface ScraperConfig {
  url: string;
  maxProducts?: number;
  timeout?: number;
  woocommerceCredentials?: {
    consumerKey: string;
    consumerSecret: string;
  };
}
