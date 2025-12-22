export const formatPrice = (price: string, currency?: string | null): string => {
  const numericPrice = parseFloat(price);
  if (Number.isNaN(numericPrice)) return price;
  const symbol = getCurrencySymbol(currency);
  return `${symbol}${numericPrice.toFixed(2)}`;
};

export const getStockLabel = (stock?: number | null, status?: string | null): string => {
  if (status === 'out_of_stock') return 'Agotado';
  if (status === 'in_stock') return 'En stock';
  if (typeof stock === 'number') {
    return stock > 0 ? `Stock ${stock}` : 'Agotado';
  }
  return 'Sin stock';
};

export const getCurrencySymbol = (currency?: string | null): string => {
  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    COP: '$',
    MXN: '$',
  };
  return symbols[currency || 'USD'] || '$';
};
