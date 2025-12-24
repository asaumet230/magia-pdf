import { ParsedProduct } from '@/lib/parsers/interfaces/IFileParser';

// Tipos de matching
export type MatchType = 'exact' | 'fuzzy' | 'none';

export interface MatchResult {
  productSKU: string;
  imageSKU: string;
  matched: boolean;
  confidence: number;      // 0-100
  matchType: MatchType;
}

export interface MatchingReport {
  totalProducts: number;
  totalImages: number;
  matched: MatchResult[];
  unmatchedProducts: string[];    // SKUs de productos sin imagen
  unmatchedImages: string[];      // Nombres de imágenes sin producto
  duplicateImages: string[];      // Imágenes con SKU duplicado
  successRate: number;            // Porcentaje de productos con imagen
}

// Interface principal - Single Responsibility: solo matching
export interface ISKUMatcher {
  /**
   * Realiza el matching entre productos e imágenes basándose en SKU
   */
  match(
    products: ParsedProduct[],
    images: Array<{ file: File; sku: string }>
  ): Promise<MatchingReport>;

  /**
   * Normaliza un SKU para comparación
   */
  normalizeSKU(sku: string): string;
}
