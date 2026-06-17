import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CartApiService } from '@core/api/cart-api.service';
import { Cart } from '@core/models/commerce.models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly cartApi = inject(CartApiService);

  readonly cart = signal<Cart | null>(null);
  readonly loading = signal(false);
  readonly itemCount = computed(() => this.cart()?.item_count ?? 0);
  readonly totalPrice = computed(() => {
    const cart = this.cart();
    if (!cart) return 0;
    return Number(cart.total_price);
  });

  async loadCart(): Promise<void> {
    this.loading.set(true);
    try {
      const cart = await firstValueFrom(this.cartApi.getCart());
      this.cart.set(cart);
    } catch {
      this.cart.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  clearLocal(): void {
    this.cart.set(null);
  }

  async addToCart(productId: number, quantity = 1): Promise<void> {
    await firstValueFrom(this.cartApi.addItem(productId, quantity));
    await this.loadCart();
  }

  async updateQuantity(itemId: number, quantity: number): Promise<void> {
    await firstValueFrom(this.cartApi.updateItem(itemId, quantity));
    await this.loadCart();
  }

  async removeItem(itemId: number): Promise<void> {
    await firstValueFrom(this.cartApi.removeItem(itemId));
    await this.loadCart();
  }

  async clearCart(): Promise<void> {
    await firstValueFrom(this.cartApi.clearCart());
    await this.loadCart();
  }
}
