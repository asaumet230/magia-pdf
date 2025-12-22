import { CatalogProduct } from '@/app/actions/catalog-actions';

export interface CatalogFilterSchema {
  categories: string[];
  tags: string[];
  attributes: Record<string, string[]>;
}

export interface CatalogSelectedFilters {
  categories: string[];
  tags: string[];
  attributes: Record<string, string[]>;
}

export interface CatalogProductIndex {
  product: CatalogProduct;
  categories: string[];
  tags: string[];
  attributes: Record<string, string[]>;
  searchableText: string;
}

export interface CatalogFilterData {
  schema: CatalogFilterSchema;
  index: CatalogProductIndex[];
}

export const buildCatalogFilterData = (products: CatalogProduct[]): CatalogFilterData => {
  const categorySet = new Set<string>();
  const tagSet = new Set<string>();
  const attributeMap = new Map<string, Set<string>>();
  const index: CatalogProductIndex[] = [];

  for (const product of products) {
    const categories = extractNames(product.categories);
    const tags = extractNames(product.tags);
    const attributes = extractAttributes(product);
    const searchableText = buildSearchableText(product);

    categories.forEach((category) => categorySet.add(category));
    tags.forEach((tag) => tagSet.add(tag));

    Object.entries(attributes).forEach(([name, values]) => {
      if (!attributeMap.has(name)) {
        attributeMap.set(name, new Set());
      }
      const store = attributeMap.get(name)!;
      values.forEach((value) => store.add(value));
    });

    index.push({
      product,
      categories,
      tags,
      attributes,
      searchableText,
    });
  }

  const attributes: Record<string, string[]> = {};
  for (const [name, values] of attributeMap.entries()) {
    attributes[name] = Array.from(values).sort((a, b) => a.localeCompare(b));
  }

  return {
    schema: {
      categories: Array.from(categorySet).sort((a, b) => a.localeCompare(b)),
      tags: Array.from(tagSet).sort((a, b) => a.localeCompare(b)),
      attributes,
    },
    index,
  };
};

export const filterIndexedProducts = (
  index: CatalogProductIndex[],
  searchQuery: string,
  selectedFilters: CatalogSelectedFilters
): CatalogProduct[] => {
  const normalizedSearch = normalizeText(searchQuery);

  return index
    .filter((entry) => {
      if (normalizedSearch && !entry.searchableText.includes(normalizedSearch)) {
        return false;
      }

      if (selectedFilters.categories.length > 0) {
        if (!hasAnyMatch(entry.categories, selectedFilters.categories)) {
          return false;
        }
      }

      if (selectedFilters.tags.length > 0) {
        if (!hasAnyMatch(entry.tags, selectedFilters.tags)) {
          return false;
        }
      }

      const attributeEntries = Object.entries(selectedFilters.attributes);
      if (attributeEntries.length > 0) {
        for (const [name, values] of attributeEntries) {
          if (values.length === 0) continue;
          const productValues = entry.attributes[name] || [];
          if (!hasAnyMatch(productValues, values)) {
            return false;
          }
        }
      }

      return true;
    })
    .map((entry) => entry.product);
};

export const getActiveFilterCount = (filters: CatalogSelectedFilters): number => {
  const attributeCount = Object.values(filters.attributes).reduce(
    (sum, values) => sum + values.length,
    0
  );
  return filters.categories.length + filters.tags.length + attributeCount;
};

const extractNames = (items?: Array<{ name?: string | null }> | null): string[] => {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => (item?.name ? String(item.name).trim() : ''))
    .filter((name): name is string => Boolean(name));
};

const extractAttributes = (product: CatalogProduct): Record<string, string[]> => {
  const attributeValues = new Map<string, Set<string>>();

  const addValue = (name?: string | null, value?: string | null) => {
    const normalizedName = name?.trim();
    const normalizedValue = value?.trim();
    if (!normalizedName || !normalizedValue) return;
    if (!attributeValues.has(normalizedName)) {
      attributeValues.set(normalizedName, new Set());
    }
    attributeValues.get(normalizedName)!.add(normalizedValue);
  };

  if (Array.isArray(product.attributes)) {
    product.attributes.forEach((attribute) => {
      const name = attribute?.name;
      if (!name) return;
      if (Array.isArray(attribute.options)) {
        attribute.options.forEach((option) => addValue(name, option));
      }
    });
  }

  if (Array.isArray(product.variations)) {
    product.variations.forEach((variation) => {
      if (!Array.isArray(variation.attributes)) return;
      variation.attributes.forEach((attr) => addValue(attr?.name, attr?.option));
    });
  }

  const result: Record<string, string[]> = {};
  for (const [name, values] of attributeValues.entries()) {
    result[name] = Array.from(values);
  }

  return result;
};

const buildSearchableText = (product: CatalogProduct): string => {
  return normalizeText(
    [
      product.title,
      product.description,
      product.shortDescription,
      product.sku,
      product.platform,
    ]
      .filter(Boolean)
      .join(' ')
  );
};

const normalizeText = (value: string): string => value.trim().toLowerCase();

const hasAnyMatch = (values: string[], selected: string[]): boolean => {
  if (values.length === 0) return false;
  const selectedSet = new Set(selected.map((value) => value.toLowerCase()));
  return values.some((value) => selectedSet.has(value.toLowerCase()));
};
