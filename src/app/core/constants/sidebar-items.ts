import { Type } from '@angular/core';
import {
  LucideGrid3x3,
  LucideImage,
  LucideLayoutDashboard,
  LucideLogOut,
  LucidePackage,
  LucideSettings,
  LucideShoppingBag,
  LucideShoppingCart,
  LucideStore,
  LucideUsers,
} from '@lucide/angular';
import { ROUTES } from './routes';

export interface SidebarItem {
  id: string;
  label: string;
  href?: string;
  icon: Type<unknown>;
  danger?: boolean;
}

export interface SidebarItems {
  main: SidebarItem[];
  secondary: SidebarItem[];
}

export const adminSidebarItems: SidebarItems = {
  main: [
    { id: 'dashboard', label: 'Dashboard', href: ROUTES.DASHBOARD.HOME, icon: LucideLayoutDashboard },
    { id: 'products', label: 'Products', href: ROUTES.DASHBOARD.PRODUCTS, icon: LucidePackage },
    { id: 'categories', label: 'Categories', href: ROUTES.DASHBOARD.CATEGORIES, icon: LucideGrid3x3 },
    { id: 'banners', label: 'Banners', href: ROUTES.DASHBOARD.BANNERS, icon: LucideImage },
    { id: 'sellers', label: 'Sellers', href: ROUTES.DASHBOARD.SELLERS, icon: LucideStore },
    { id: 'orders', label: 'Orders', href: ROUTES.DASHBOARD.ORDERS, icon: LucideShoppingCart },
    { id: 'carts', label: 'Carts', href: ROUTES.DASHBOARD.CARTS, icon: LucideShoppingBag },
    { id: 'customers', label: 'Customers', href: ROUTES.DASHBOARD.CUSTOMERS, icon: LucideUsers },
  ],
  secondary: [
    { id: 'settings', label: 'Settings', href: ROUTES.DASHBOARD.SETTINGS, icon: LucideSettings },
    { id: 'logout', label: 'Sign out', icon: LucideLogOut, danger: true },
  ],
};
