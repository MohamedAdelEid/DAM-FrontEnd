import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideMinus, LucidePlus, LucideShoppingBag, LucideTrash2 } from '@lucide/angular';
import { ROUTES } from '@core/constants/routes';
import { CartService } from '@core/services/cart.service';
import { getApiErrorMessage } from '@core/utils/api-error';
import { mediaUrl } from '@core/utils/api-query';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { LoadingComponent } from '@shared/components/dashboard';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, HlmButtonImports, LoadingComponent, LucideMinus, LucidePlus, LucideShoppingBag, LucideTrash2],
  template: `
    <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 class="text-3xl font-extrabold mb-2">Shopping Cart</h1>
      <p class="text-muted-foreground mb-8">Review items before checkout</p>

      @if (cartService.loading()) {
        <app-loading message="Loading cart..." />
      } @else if ((cartService.cart()?.items?.length ?? 0) === 0) {
        <div class="rounded-2xl border border-border bg-card p-12 text-center">
          <svg lucideShoppingBag class="w-16 h-16 mx-auto text-muted-foreground/40 mb-4"></svg>
          <h2 class="text-xl font-bold mb-2">Your cart is empty</h2>
          <p class="text-muted-foreground mb-6">Browse products and add items to get started.</p>
          <a hlmBtn [routerLink]="routes.STORE">Continue shopping</a>
        </div>
      } @else {
        <div class="grid lg:grid-cols-3 gap-8">
          <div class="lg:col-span-2 space-y-4">
            @for (item of cartService.cart()!.items; track item.id) {
              <div class="flex gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
                <div class="h-24 w-24 shrink-0 rounded-lg bg-muted overflow-hidden">
                  @if (item.product.primary_image) {
                    <img [src]="mediaUrl(item.product.primary_image)" [alt]="item.product.name" class="h-full w-full object-cover" />
                  }
                </div>
                <div class="flex-1 min-w-0">
                  <h3 class="font-bold truncate">{{ item.product.name }}</h3>
                  <p class="text-sm text-muted-foreground mt-1">{{ item.unit_price | currency }} each</p>
                  <div class="flex items-center gap-3 mt-3">
                    <div class="flex items-center rounded-lg border border-border">
                      <button type="button" class="p-2 hover:bg-muted disabled:opacity-40" [disabled]="updatingId() === item.id || item.quantity <= 1" (click)="changeQty(item.id, item.quantity - 1)">
                        <svg lucideMinus class="w-4 h-4"></svg>
                      </button>
                      <span class="px-3 text-sm font-semibold min-w-[2rem] text-center">{{ item.quantity }}</span>
                      <button type="button" class="p-2 hover:bg-muted disabled:opacity-40" [disabled]="updatingId() === item.id || item.quantity >= item.product.stock" (click)="changeQty(item.id, item.quantity + 1)">
                        <svg lucidePlus class="w-4 h-4"></svg>
                      </button>
                    </div>
                    <button type="button" class="p-2 text-destructive hover:bg-destructive/10 rounded-lg" [disabled]="updatingId() === item.id" (click)="remove(item.id)">
                      <svg lucideTrash2 class="w-4 h-4"></svg>
                    </button>
                  </div>
                </div>
                <div class="text-right font-bold text-primary">{{ item.subtotal | currency }}</div>
              </div>
            }
            <button hlmBtn variant="outline" type="button" (click)="clearAll()" [disabled]="clearing()">Clear cart</button>
          </div>

          <div class="rounded-2xl border border-border bg-card p-6 h-fit shadow-sm sticky top-24">
            <h2 class="text-lg font-bold mb-4">Order summary</h2>
            <div class="space-y-3 text-sm">
              <div class="flex justify-between">
                <span class="text-muted-foreground">Items ({{ cartService.itemCount() }})</span>
                <span>{{ cartService.totalPrice() | currency }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-muted-foreground">Shipping</span>
                <span class="text-emerald-600 font-medium">Calculated at checkout</span>
              </div>
              <div class="border-t border-border pt-3 flex justify-between font-bold text-base">
                <span>Subtotal</span>
                <span class="text-primary">{{ cartService.totalPrice() | currency }}</span>
              </div>
            </div>
            <button hlmBtn class="w-full mt-6 h-12 font-bold" [routerLink]="routes.CHECKOUT">Proceed to checkout</button>
            <a [routerLink]="routes.STORE" class="block text-center text-sm text-primary mt-4 hover:underline">Continue shopping</a>
          </div>
        </div>
      }
    </div>
  `,
})
export class CartPageComponent implements OnInit {
  protected readonly cartService = inject(CartService);
  protected readonly routes = ROUTES;
  protected readonly mediaUrl = mediaUrl;
  private readonly toast = inject(ToastService);

  protected readonly updatingId = signal<number | null>(null);
  protected readonly clearing = signal(false);

  ngOnInit(): void {
    this.cartService.loadCart();
  }

  protected async changeQty(itemId: number, quantity: number): Promise<void> {
    this.updatingId.set(itemId);
    try {
      await this.cartService.updateQuantity(itemId, quantity);
    } catch (error) {
      this.toast.error({ title: 'Update failed', description: getApiErrorMessage(error) });
    } finally {
      this.updatingId.set(null);
    }
  }

  protected async remove(itemId: number): Promise<void> {
    this.updatingId.set(itemId);
    try {
      await this.cartService.removeItem(itemId);
      this.toast.success({ title: 'Item removed' });
    } catch (error) {
      this.toast.error({ title: 'Remove failed', description: getApiErrorMessage(error) });
    } finally {
      this.updatingId.set(null);
    }
  }

  protected async clearAll(): Promise<void> {
    this.clearing.set(true);
    try {
      await this.cartService.clearCart();
      this.toast.success({ title: 'Cart cleared' });
    } catch (error) {
      this.toast.error({ title: 'Clear failed', description: getApiErrorMessage(error) });
    } finally {
      this.clearing.set(false);
    }
  }
}
