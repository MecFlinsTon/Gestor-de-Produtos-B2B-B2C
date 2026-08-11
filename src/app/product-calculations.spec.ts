import {
  buildSalePayload,
  calculateAvailableStock,
  calculateSaleItem,
  calculateSaleSummary,
  getDiscountPercent,
  type Product,
} from './product-calculations';

const product: Product = {
  id: 1,
  name: 'Teclado Mecanico',
  category: 'Periferico',
  price: 100,
  stock: 20,
  selectedQuantity: 10,
  channel: 'B2B',
};

describe('calculos de venda', () => {
  it('aplica desconto B2B conforme a quantidade', () => {
    expect(getDiscountPercent('B2B', 1)).toBe(12);
    expect(getDiscountPercent('B2B', 10)).toBe(18);
  });

  it('aplica desconto B2C apenas a partir de 3 unidades', () => {
    expect(getDiscountPercent('B2C', 2)).toBe(0);
    expect(getDiscountPercent('B2C', 3)).toBe(6);
  });

  it('calcula estoque dinamicamente apos a quantidade selecionada', () => {
    expect(calculateAvailableStock(20, 8)).toBe(12);
    expect(calculateAvailableStock(5, 8)).toBe(0);
  });

  it('calcula item de venda com valor final e desconto', () => {
    const item = calculateSaleItem(product);

    expect(item.quantity).toBe(10);
    expect(item.discountPercent).toBe(18);
    expect(item.finalUnitPrice).toBe(82);
    expect(item.total).toBe(820);
    expect(item.availableStock).toBe(10);
  });

  it('calcula resumo e objeto emitido da venda', () => {
    const items = [calculateSaleItem(product)];
    const summary = calculateSaleSummary(items);
    const payload = buildSalePayload(items, '2026-08-11T00:00:00.000Z');

    expect(summary).toEqual({
      itemCount: 10,
      subtotal: 1000,
      discountTotal: 180,
      total: 820,
    });
    expect(payload.products).toHaveLength(1);
    expect(payload.summary.total).toBe(820);
    expect(payload.createdAt).toBe('2026-08-11T00:00:00.000Z');
  });
});
