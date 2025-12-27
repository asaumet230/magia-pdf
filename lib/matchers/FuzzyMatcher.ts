import {
  ISKUMatcher,
  MatchResult,
  MatchingReport,
  MatchType,
} from './interfaces/ISKUMatcher';
import { ParsedProduct } from '@/lib/parsers/interfaces/IFileParser';
import { SKUNormalizer } from './SKUNormalizer';

/**
 * FuzzyMatcher - Implementación de ISKUMatcher con matching exacto
 * Aplica SRP: Solo matching de SKUs
 * Puede extenderse para fuzzy matching más avanzado (Levenshtein, etc.)
 */
export class FuzzyMatcher implements ISKUMatcher {
  /**
   * Realiza matching entre productos e imágenes
   */
  async match(
    products: ParsedProduct[],
    images: Array<{ file: File; sku: string }>
  ): Promise<MatchingReport> {
    // DEBUG: Log de productos e imágenes
    console.log('🔍 FuzzyMatcher - Iniciando matching');
    console.log('📦 Productos:', products.length, products.map(p => p.sku));
    console.log('🖼️  Imágenes:', images.length, images.map(i => i.sku));

    // Crear mapa de imágenes por SKU normalizado
    const imageMap = new Map<string, { file: File; sku: string }>();
    const duplicateSKUs = new Set<string>();

    images.forEach((img) => {
      const normalizedSKU = this.normalizeSKU(img.sku);
      console.log(`  Imagen: "${img.sku}" → normalizado: "${normalizedSKU}"`);

      // Detectar duplicados
      if (imageMap.has(normalizedSKU)) {
        duplicateSKUs.add(img.sku);
      } else {
        imageMap.set(normalizedSKU, img);
      }
    });

    // Realizar matching
    const matched: MatchResult[] = [];
    const unmatchedProducts: string[] = [];

    products.forEach((product) => {
      const normalizedProductSKU = this.normalizeSKU(product.sku);
      const matchedImage = imageMap.get(normalizedProductSKU);

      console.log(`  Producto: "${product.sku}" → normalizado: "${normalizedProductSKU}" → match: ${matchedImage ? '✓' : '✗'}`);

      if (matchedImage) {
        matched.push({
          productSKU: product.sku,
          imageSKU: matchedImage.sku,
          matched: true,
          confidence: 100, // Exact match
          matchType: 'exact' as MatchType,
        });

        // Remover del mapa para detectar imágenes sin producto
        imageMap.delete(normalizedProductSKU);
      } else {
        unmatchedProducts.push(product.sku);
      }
    });

    // Imágenes restantes = sin producto asociado
    const unmatchedImages = Array.from(imageMap.values()).map((img) => img.sku);

    return {
      totalProducts: products.length,
      totalImages: images.length,
      matched,
      unmatchedProducts,
      unmatchedImages,
      duplicateImages: Array.from(duplicateSKUs),
      successRate: products.length > 0 ? (matched.length / products.length) * 100 : 0,
    };
  }

  /**
   * Normaliza SKU usando SKUNormalizer
   */
  normalizeSKU(sku: string): string {
    return SKUNormalizer.normalize(sku);
  }
}
