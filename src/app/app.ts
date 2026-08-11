import { CurrencyPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  type Product,
  type SaleChannel,
  buildSalePayload,
  calculateAvailableStock,
  calculateSaleItem,
  calculateSaleSummary,
} from './product-calculations';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly channels: SaleChannel[] = ['B2C', 'B2B'];

  protected readonly products = signal<Product[]>([
    {
      id: 1,
      name: 'Mouse Gamer Orion',
      category: 'Periferico',
      price: 149.9,
      stock: 32,
      selectedQuantity: 2,
      channel: 'B2C',
    },
    {
      id: 2,
      name: 'Teclado Mecanico Atlas',
      category: 'Periferico',
      price: 289.9,
      stock: 18,
      selectedQuantity: 1,
      channel: 'B2B',
    },
    {
      id: 3,
      name: 'Headset Pulse 7.1',
      category: 'Audio',
      price: 219.9,
      stock: 24,
      selectedQuantity: 0,
      channel: 'B2C',
    },
    {
      id: 4,
      name: 'Webcam Full HD',
      category: 'Video',
      price: 179.9,
      stock: 10,
      selectedQuantity: 3,
      channel: 'B2B',
    },
  ]);

  protected readonly saleItems = computed(() =>
    this.products()
      .map((product) => calculateSaleItem(product))
      .filter((item) => item.quantity > 0),
  );

  protected readonly saleSummary = computed(() => calculateSaleSummary(this.saleItems()));

  protected readonly salePayload = computed(() => buildSalePayload(this.saleItems()));

  protected updatePrice(productId: number, value: string): void {
    this.updateProduct(productId, {
      price: this.toPositiveNumber(value),
    });
  }

  protected updateStock(productId: number, value: string): void {
    const stock = Math.floor(this.toPositiveNumber(value));

    this.products.update((products) =>
      products.map((product) => {
        if (product.id !== productId) {
          return product;
        }

        return {
          ...product,
          stock,
          selectedQuantity: Math.min(product.selectedQuantity, stock),
        };
      }),
    );
  }

  protected updateQuantity(productId: number, value: string): void {
    const quantity = Math.floor(this.toPositiveNumber(value));

    this.products.update((products) =>
      products.map((product) =>
        product.id === productId
          ? {
              ...product,
              selectedQuantity: Math.min(quantity, product.stock),
            }
          : product,
      ),
    );
  }

  protected updateChannel(productId: number, channel: SaleChannel): void {
    this.updateProduct(productId, { channel });
  }

  protected getAvailableStock(product: Product): number {
    return calculateAvailableStock(product.stock, product.selectedQuantity);
  }

  private updateProduct(productId: number, changes: Partial<Product>): void {
    this.products.update((products) =>
      products.map((product) => (product.id === productId ? { ...product, ...changes } : product)),
    );
  }

  private toPositiveNumber(value: string): number {
    const numberValue = Number(value);

    if (!Number.isFinite(numberValue) || numberValue < 0) {
      return 0;
    }

    return numberValue;
  }
}


