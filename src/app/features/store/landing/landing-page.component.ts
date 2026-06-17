import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { LucideArrowRight, LucideChevronLeft, LucideChevronRight, LucideShoppingBag, LucideStore } from '@lucide/angular';
import { NgmMotionDirective } from '@scripttype/ng-motion';
import { ContentApiService } from '@core/api/content-api.service';
import { ROUTES } from '@core/constants/routes';
import { Banner, Category, LandingPageData, Product, Seller } from '@core/models/catalog.models';
import { mediaUrl } from '@core/utils/api-query';
import { AuthService } from '@core/services/auth.service';
import { CartService } from '@core/services/cart.service';
import { ToastService } from '@core/services/toast.service';
import { getApiErrorMessage } from '@core/utils/api-error';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { LoadingComponent } from '@shared/components/dashboard';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    NgmMotionDirective,
    HlmButtonImports,
    LoadingComponent,
    LucideArrowRight,
    LucideChevronLeft,
    LucideChevronRight,
    LucideShoppingBag,
    LucideStore,
  ],
  template: `
    @if (loading()) {
      <app-loading message="Loading store..." />
    } @else {
      <!-- Hero Carousel -->
      @if (banners().length) {
        <section class="relative overflow-hidden bg-slate-900">
          <div class="relative h-[420px] sm:h-[500px]">
            @for (banner of banners(); track banner.id; let i = $index) {
              @if (i === activeSlide()) {
                <div
                  ngmMotion
                  [initial]="{ opacity: 0, scale: 1.05 }"
                  [animate]="{ opacity: 1, scale: 1 }"
                  [transition]="{ duration: 0.6 }"
                  class="absolute inset-0"
                >
                  <img
                    [src]="mediaUrl(banner.image)"
                    [alt]="banner.title"
                    class="absolute inset-0 h-full w-full object-cover opacity-60"
                  />
                  <div class="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/50 to-transparent"></div>
                  <div class="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
                    <p class="text-orange-400 font-semibold text-sm uppercase tracking-widest mb-3">New Collection</p>
                    <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white max-w-2xl leading-tight">{{ banner.title }}</h1>
                    @if (banner.subtitle) {
                      <p class="mt-4 text-lg text-slate-300 max-w-xl">{{ banner.subtitle }}</p>
                    }
                    <div class="mt-8">
                      <a hlmBtn size="lg" class="gap-2 h-12 px-8 text-base font-bold" [href]="banner.link_url || '#products'">
                        {{ banner.button_text || 'Shop Now' }}
                        <svg lucideArrowRight class="w-5 h-5"></svg>
                      </a>
                    </div>
                  </div>
                </div>
              }
            }
          </div>

          @if (banners().length > 1) {
            <button type="button" (click)="prevSlide()" class="absolute left-4 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur hover:bg-white/30 transition-colors">
              <svg lucideChevronLeft class="w-5 h-5"></svg>
            </button>
            <button type="button" (click)="nextSlide()" class="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur hover:bg-white/30 transition-colors">
              <svg lucideChevronRight class="w-5 h-5"></svg>
            </button>
            <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              @for (banner of banners(); track banner.id; let i = $index) {
                <button
                  type="button"
                  (click)="activeSlide.set(i)"
                  class="h-2 rounded-full transition-all"
                  [class]="i === activeSlide() ? 'w-8 bg-white' : 'w-2 bg-white/50'"
                ></button>
              }
            </div>
          }
        </section>
      }

      <!-- Categories -->
      <section id="categories" class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div class="flex items-end justify-between mb-8">
          <div>
            <h2 class="text-2xl sm:text-3xl font-extrabold">Shop by Category</h2>
            <p class="text-muted-foreground mt-2">Browse our curated collections</p>
          </div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          @for (category of categories(); track category.id) {
            <a
              href="#products"
              ngmMotion
              [initial]="{ opacity: 0, y: 16 }"
              [animate]="{ opacity: 1, y: 0 }"
              [transition]="{ duration: 0.4, delay: $index * 0.05 }"
              class="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-lg hover:border-primary/30 transition-all duration-300"
            >
              <div class="relative aspect-[4/3] bg-gradient-to-br from-primary/10 to-orange-100 overflow-hidden">
                @if (category.image) {
                  <img [src]="mediaUrl(category.image)" [alt]="category.name" class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                } @else {
                  <div class="flex h-full items-center justify-center text-4xl font-black text-primary/30">{{ category.name.charAt(0) }}</div>
                }
              </div>
              <div class="p-4">
                <h3 class="font-bold text-foreground group-hover:text-primary transition-colors">{{ category.name }}</h3>
                <p class="text-xs text-muted-foreground mt-1">{{ category.product_count }} products</p>
              </div>
            </a>
          } @empty {
            <p class="col-span-full text-center text-muted-foreground py-8">No categories yet.</p>
          }
        </div>
      </section>

      <!-- Featured Products -->
      <section id="products" class="bg-muted/30 py-16">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div class="flex items-end justify-between mb-8">
            <div>
              <h2 class="text-2xl sm:text-3xl font-extrabold">Featured Products</h2>
              <p class="text-muted-foreground mt-2">Hand-picked items from our top sellers</p>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            @for (product of products(); track product.id) {
              <article
                ngmMotion
                [initial]="{ opacity: 0, y: 16 }"
                [animate]="{ opacity: 1, y: 0 }"
                [transition]="{ duration: 0.4, delay: $index * 0.05 }"
                class="group rounded-2xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
              >
                <div class="relative aspect-square bg-muted overflow-hidden">
                  @if (product.primary_image) {
                    <img [src]="mediaUrl(product.primary_image)" [alt]="product.name" class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  } @else {
                    <div class="flex h-full items-center justify-center text-muted-foreground">
                      <svg lucideShoppingBag class="w-12 h-12 opacity-30"></svg>
                    </div>
                  }
                  @if (product.stock === 0) {
                    <span class="absolute top-3 left-3 rounded-full bg-destructive px-3 py-1 text-xs font-bold text-white">Out of stock</span>
                  }
                </div>
                <div class="p-4 space-y-2">
                  <p class="text-xs text-muted-foreground">{{ product.category_name }}</p>
                  <h3 class="font-bold line-clamp-2 group-hover:text-primary transition-colors">{{ product.name }}</h3>
                  <p class="text-xs text-muted-foreground">{{ product.seller_store_name }}</p>
                  <div class="flex items-center justify-between pt-2 gap-2">
                    <span class="text-lg font-extrabold text-primary">{{ product.price | currency }}</span>
                    <button
                      hlmBtn
                      size="sm"
                      class="shrink-0"
                      [disabled]="product.stock === 0 || addingId() === product.id"
                      (click)="addToCart(product, $event)"
                    >
                      @if (addingId() === product.id) {
                        Adding...
                      } @else {
                        Add to cart
                      }
                    </button>
                  </div>
                </div>
              </article>
            } @empty {
              <p class="col-span-full text-center text-muted-foreground py-8">No products available yet.</p>
            }
          </div>
        </div>
      </section>

      <!-- Sellers -->
      <section id="sellers" class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div class="mb-8">
          <h2 class="text-2xl sm:text-3xl font-extrabold">Top Sellers</h2>
          <p class="text-muted-foreground mt-2">Discover trusted stores on our marketplace</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (seller of sellers(); track seller.id) {
            <div
              ngmMotion
              [initial]="{ opacity: 0, y: 16 }"
              [animate]="{ opacity: 1, y: 0 }"
              [transition]="{ duration: 0.4, delay: $index * 0.05 }"
              class="rounded-2xl border border-border bg-card p-6 text-center shadow-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300"
            >
              <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary overflow-hidden">
                @if (seller.logo) {
                  <img [src]="mediaUrl(seller.logo)" [alt]="seller.store_name" class="h-full w-full object-cover" />
                } @else {
                  <svg lucideStore class="w-8 h-8"></svg>
                }
              </div>
              <h3 class="font-bold text-lg">{{ seller.store_name }}</h3>
              <p class="text-sm text-muted-foreground mt-2 line-clamp-2">{{ seller.description || 'Quality products from a trusted seller.' }}</p>
              <p class="text-xs font-semibold text-primary mt-3">{{ seller.product_count }} products</p>
            </div>
          } @empty {
            <p class="col-span-full text-center text-muted-foreground py-8">No sellers yet.</p>
          }
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary to-blue-700 px-8 py-12 sm:px-16 sm:py-16 text-center text-white">
          <div class="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_50%,white,transparent_50%)]"></div>
          <div class="relative">
            <h2 class="text-2xl sm:text-4xl font-extrabold">Start selling on DAM Store</h2>
            <p class="mt-4 text-blue-100 max-w-xl mx-auto">Join our marketplace, list your products, and reach thousands of customers.</p>
            <a hlmBtn size="lg" variant="secondary" [routerLink]="routes.AUTH.REGISTER" class="mt-8 gap-2 h-12 px-8 font-bold">
              Become a Seller
              <svg lucideArrowRight class="w-5 h-5"></svg>
            </a>
          </div>
        </div>
      </section>
    }
  `,
})
export class LandingPageComponent implements OnInit {
  private readonly contentApi = inject(ContentApiService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly routes = ROUTES;
  protected readonly mediaUrl = mediaUrl;
  protected readonly loading = signal(true);
  protected readonly addingId = signal<number | null>(null);
  protected readonly banners = signal<Banner[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly products = signal<Product[]>([]);
  protected readonly sellers = signal<Seller[]>([]);
  protected readonly activeSlide = signal(0);

  ngOnInit(): void {
    this.contentApi
      .getLanding()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: LandingPageData) => {
          this.banners.set(data.banners);
          this.categories.set(data.categories);
          this.products.set(data.featured_products);
          this.sellers.set(data.sellers);
          this.loading.set(false);
          this.startCarousel();
        },
        error: () => this.loading.set(false),
      });
  }

  protected prevSlide(): void {
    const len = this.banners().length;
    if (!len) return;
    this.activeSlide.update((i) => (i - 1 + len) % len);
  }

  protected nextSlide(): void {
    const len = this.banners().length;
    if (!len) return;
    this.activeSlide.update((i) => (i + 1) % len);
  }

  private startCarousel(): void {
    if (this.banners().length <= 1) return;
    const interval = setInterval(() => this.nextSlide(), 5000);
    this.destroyRef.onDestroy(() => clearInterval(interval));
  }

  protected async addToCart(product: Product, event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    if (!this.auth.isAuthenticated()) {
      await this.router.navigate([ROUTES.AUTH.LOGIN]);
      return;
    }
    this.addingId.set(product.id);
    try {
      await this.cartService.addToCart(product.id, 1);
      this.toast.success({ title: 'Added to cart', description: product.name });
    } catch (error) {
      this.toast.error({ title: 'Could not add to cart', description: getApiErrorMessage(error) });
    } finally {
      this.addingId.set(null);
    }
  }
}
