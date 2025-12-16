export interface WooCommerceCredentials {
  consumerKey: string;
  consumerSecret: string;
}

export interface WooCommerceImage {
  id: number;
  src: string;
  name: string;
  alt: string;
}

export interface WooCommerceCategory {
  id: number;
  name: string;
  slug: string;
}

export interface WooCommerceTag {
  id: number;
  name: string;
  slug: string;
}

export interface WooCommerceAttribute {
  id: number;
  name: string;
  position: number;
  visible: boolean;
  variation: boolean;
  options: string[];
}

export interface WooCommerceVariation {
  id: number;
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;
  stock_quantity: number | null;
  stock_status: string;
  image: WooCommerceImage;
  attributes: Array<{
    id: number;
    name: string;
    option: string;
  }>;
}

export interface WooCommerceApiProduct {
  id: number;
  name: string;
  slug: string;
  permalink: string;

  // Precios
  price: string;
  regular_price: string;
  sale_price: string;
  on_sale: boolean;

  // Descripciones
  description: string;
  short_description: string;

  // SKU y stock
  sku: string;
  stock_quantity: number | null;
  stock_status: string;
  manage_stock: boolean;

  // Imágenes
  images: WooCommerceImage[];

  // Categorías y tags
  categories: WooCommerceCategory[];
  tags: WooCommerceTag[];

  // Atributos y variaciones
  attributes: WooCommerceAttribute[];
  variations: number[]; // Array de IDs de variaciones

  // Metadata adicional
  type: string; // simple, variable, grouped, external
  featured: boolean;
  catalog_visibility: string;
  average_rating: string;
  rating_count: number;

  // Dimensiones
  dimensions?: {
    length: string;
    width: string;
    height: string;
  };
  weight?: string;
}

export interface WooCommerceApiResponse {
  products: WooCommerceApiProduct[];
  totalPages: number;
  totalProducts: number;
}
