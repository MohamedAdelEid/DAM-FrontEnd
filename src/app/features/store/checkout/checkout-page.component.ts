import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideCheckCircle, LucideShoppingBag } from '@lucide/angular';
import { firstValueFrom } from 'rxjs';
import { OrdersApiService } from '@core/api/orders-api.service';
import { ROUTES } from '@core/constants/routes';
import { Order } from '@core/models/commerce.models';
import { CartService } from '@core/services/cart.service';
import { getApiErrorMessage } from '@core/utils/api-error';
import { ToastService } from '@core/services/toast.service';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { LoadingComponent } from '@shared/components/dashboard';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    RouterLink,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    LoadingComponent,
    LucideCheckCircle,
    LucideShoppingBag,
  ],
  template: `
    <div class="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      @if (completedOrder(); as order) {
        <div class="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <svg lucideCheckCircle class="w-10 h-10"></svg>
          </div>
          <h1 class="text-2xl font-extrabold mb-2">Order placed successfully!</h1>
          <p class="text-muted-foreground mb-1">Order #{{ order.id }}</p>
          <p class="text-lg font-bold text-primary mb-6">Total: {{ order.total | currency }}</p>
          <div class="flex flex-col sm:flex-row gap-3 justify-center">
            <a hlmBtn [routerLink]="routes.MY_ORDERS">View my orders</a>
            <a hlmBtn variant="outline" [routerLink]="routes.STORE">Continue shopping</a>
          </div>
        </div>
      } @else {
        <h1 class="text-3xl font-extrabold mb-2">Checkout</h1>
        <p class="text-muted-foreground mb-8">Complete your purchase</p>

        @if (cartService.loading()) {
          <app-loading />
        } @else if ((cartService.cart()?.items?.length ?? 0) === 0) {
          <div class="rounded-2xl border border-border bg-card p-10 text-center">
            <svg lucideShoppingBag class="w-12 h-12 mx-auto text-muted-foreground/40 mb-4"></svg>
            <p class="text-muted-foreground mb-4">Your cart is empty.</p>
            <a hlmBtn [routerLink]="routes.STORE">Go to store</a>
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="placeOrder()" class="space-y-6">
            <div class="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
              <h2 class="font-bold text-lg">Shipping</h2>
              <div>
                <label hlmLabel for="shipping">Shipping cost ($)</label>
                <input hlmInput id="shipping" type="number" step="0.01" min="0" formControlName="shipping_cost" class="mt-2 max-w-xs" />
              </div>
            </div>

            <div class="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h2 class="font-bold text-lg mb-4">Order summary</h2>
              <div class="space-y-2 text-sm mb-4">
                @for (item of cartService.cart()!.items; track item.id) {
                  <div class="flex justify-between">
                    <span>{{ item.product.name }} × {{ item.quantity }}</span>
                    <span>{{ item.subtotal | currency }}</span>
                  </div>
                }
              </div>
              <div class="border-t border-border pt-4 space-y-2 text-sm">
                <div class="flex justify-between"><span>Subtotal</span><span>{{ cartService.totalPrice() | currency }}</span></div>
                <div class="flex justify-between"><span>Shipping</span><span>{{ shippingCost() | currency }}</span></div>
                <div class="flex justify-between font-bold text-base pt-2"><span>Total</span><span class="text-primary">{{ grandTotal() | currency }}</span></div>
              </div>
            </div>

            <div class="flex gap-3">
              <a hlmBtn variant="outline" [routerLink]="routes.CART">Back to cart</a>
              <button hlmBtn type="submit" class="flex-1 h-12 font-bold" [disabled]="submitting()">
                {{ submitting() ? 'Placing order...' : 'Place order' }}
              </button>
            </div>
          </form>
        }
      }
    </div>
  `,
})
export class CheckoutPageComponent implements OnInit {
  protected readonly cartService = inject(CartService);
  protected readonly routes = ROUTES;
  private readonly ordersApi = inject(OrdersApiService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  protected readonly submitting = signal(false);
  protected readonly completedOrder = signal<Order | null>(null);

  readonly form = this.fb.nonNullable.group({
    shipping_cost: ['0', [Validators.required, Validators.min(0)]],
  });

  protected readonly shippingCost = computed(() => Number(this.form.getRawValue().shipping_cost) || 0);
  protected readonly grandTotal = computed(() => this.cartService.totalPrice() + this.shippingCost());

  ngOnInit(): void {
    this.cartService.loadCart();
  }

  protected async placeOrder(): Promise<void> {
    if (this.form.invalid) return;
    this.submitting.set(true);
    try {
      const order = await firstValueFrom(
        this.ordersApi.checkout({ shipping_cost: this.form.getRawValue().shipping_cost }),
      );
      await this.cartService.loadCart();
      this.completedOrder.set(order);
      this.toast.success({ title: 'Order placed', description: `Order #${order.id} confirmed.` });
    } catch (error) {
      this.toast.error({ title: 'Checkout failed', description: getApiErrorMessage(error) });
    } finally {
      this.submitting.set(false);
    }
  }
}
