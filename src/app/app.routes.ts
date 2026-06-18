import { Routes } from '@angular/router';

import { adminGuard } from '@core/guards/admin.guard';

import { authGuard, guestGuard } from '@core/guards/auth.guard';

import { sellerGuard } from '@core/guards/seller.guard';

import { AuthLayoutComponent } from '@layouts/auth/auth-layout.component';

import { DashboardLayoutComponent } from '@layouts/dashboard/dashboard-layout.component';

import { StoreLayoutComponent } from '@layouts/store/store-layout.component';

import { ForgotPasswordPageComponent } from '@features/auth/forgot-password/forgot-password-page.component';

import { LoginPageComponent } from '@features/auth/login/login-page.component';

import { RegisterPageComponent } from '@features/auth/register/register-page.component';

import { ResetPasswordPageComponent } from '@features/auth/reset-password/reset-password-page.component';

import { VerifyEmailPageComponent } from '@features/auth/verify-email/verify-email-page.component';

import { VerifyResetOtpPageComponent } from '@features/auth/verify-reset-otp/verify-reset-otp-page.component';

import { AdminCartsPageComponent } from '@features/dashboard/carts/admin-carts-page.component';
import { CustomersPageComponent } from '@features/dashboard/customers/customers-page.component';
import { SettingsPageComponent } from '@features/dashboard/settings/settings-page.component';

import { BannersPageComponent } from '@features/dashboard/banners/banners-page.component';

import { CategoriesPageComponent } from '@features/dashboard/categories/categories-page.component';

import { DashboardHomePageComponent } from '@features/dashboard/home/dashboard-home-page.component';

import { AdminOrdersPageComponent } from '@features/dashboard/orders/admin-orders-page.component';

import { SellerOrdersPageComponent } from '@features/dashboard/seller/seller-orders-page.component';
import { SellerProductsPageComponent } from '@features/dashboard/seller/seller-products-page.component';
import { SellerStorePageComponent } from '@features/dashboard/seller/seller-store-page.component';

import { PlaceholderPageComponent } from '@features/dashboard/placeholder/placeholder-page.component';

import { ProductsPageComponent } from '@features/dashboard/products/products-page.component';

import { SellersPageComponent } from '@features/dashboard/sellers/sellers-page.component';

import { CartPageComponent } from '@features/store/cart/cart-page.component';

import { CheckoutPageComponent } from '@features/store/checkout/checkout-page.component';

import { LandingPageComponent } from '@features/store/landing/landing-page.component';

import { MyOrdersPageComponent } from '@features/store/orders/my-orders-page.component';



export const routes: Routes = [

  {

    path: '',

    component: StoreLayoutComponent,

    children: [

      { path: '', component: LandingPageComponent },

      { path: 'cart', component: CartPageComponent, canActivate: [authGuard] },

      { path: 'checkout', component: CheckoutPageComponent, canActivate: [authGuard] },

      { path: 'orders', component: MyOrdersPageComponent, canActivate: [authGuard] },

    ],

  },

  {

    path: 'auth',

    component: AuthLayoutComponent,

    canActivate: [guestGuard],

    children: [

      { path: '', redirectTo: 'login', pathMatch: 'full' },

      { path: 'login', component: LoginPageComponent },

      { path: 'register', component: RegisterPageComponent },

      { path: 'verify-email', component: VerifyEmailPageComponent },

      { path: 'forgot-password', component: ForgotPasswordPageComponent },

      { path: 'verify-reset-otp', component: VerifyResetOtpPageComponent },

      { path: 'reset-password', component: ResetPasswordPageComponent },

    ],

  },

  {

    path: 'dashboard',

    component: DashboardLayoutComponent,

    canActivate: [authGuard],

    children: [

      { path: '', component: DashboardHomePageComponent },

      { path: 'my-products', component: SellerProductsPageComponent, canActivate: [sellerGuard] },

      { path: 'my-orders', component: SellerOrdersPageComponent, canActivate: [sellerGuard] },

      { path: 'store', component: SellerStorePageComponent, canActivate: [sellerGuard] },

      { path: 'products', component: ProductsPageComponent, canActivate: [adminGuard] },

      { path: 'categories', component: CategoriesPageComponent, canActivate: [adminGuard] },

      { path: 'banners', component: BannersPageComponent, canActivate: [adminGuard] },

      { path: 'sellers', component: SellersPageComponent, canActivate: [adminGuard] },

      { path: 'orders', component: AdminOrdersPageComponent, canActivate: [adminGuard] },

      { path: 'carts', component: AdminCartsPageComponent, canActivate: [adminGuard] },

      { path: 'customers', component: CustomersPageComponent, canActivate: [adminGuard] },

      { path: 'settings', component: SettingsPageComponent, canActivate: [authGuard] },

      { path: '**', redirectTo: '' },

    ],

  },

  { path: '**', redirectTo: 'dashboard' },

];


