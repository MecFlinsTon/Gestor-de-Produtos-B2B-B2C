export type SaleChannel = 'B2B' | 'B2C';

export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  selectedQuantity: number;
  channel: SaleChannel;
};

export type SaleItem = {
  productId: number;
  name: string;
  channel: SaleChannel;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  finalUnitPrice: number;
  availableStock: number;
  total: number;
};

export type SaleSummary = {
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  total: number;
};

export type SalePayload = {
  createdAt: string;
  products: SaleItem[];
  summary: SaleSummary;
};

export const getDiscountPercent = (channel: SaleChannel, quantity: number): number => {
  if (channel === 'B2B') {
    return quantity >= 10 ? 18 : 12;
  }

  return quantity >= 3 ? 6 : 0;
};

export const calculateAvailableStock = (stock: number, selectedQuantity: number): number =>
  Math.max(stock - selectedQuantity, 0);

export const calculateSaleItem = (product: Product): SaleItem => {
  const quantity = Math.min(Math.max(product.selectedQuantity, 0), product.stock);
  const discountPercent = getDiscountPercent(product.channel, quantity);
  const discountMultiplier = 1 - discountPercent / 100;
  const finalUnitPrice = product.price * discountMultiplier;

  return {
    productId: product.id,
    name: product.name,
    channel: product.channel,
    quantity,
    unitPrice: product.price,
    discountPercent,
    finalUnitPrice,
    availableStock: calculateAvailableStock(product.stock, quantity),
    total: finalUnitPrice * quantity,
  };
};

export const calculateSaleSummary = (items: SaleItem[]): SaleSummary => {
  const subtotal = items.reduce((total, item) => total + item.unitPrice * item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.total, 0);

  return {
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
    subtotal,
    discountTotal: subtotal - total,
    total,
  };
};

export const buildSalePayload = (
  items: SaleItem[],
  createdAt = new Date().toISOString(),
): SalePayload => ({
  createdAt,
  products: items,
  summary: calculateSaleSummary(items),
});
