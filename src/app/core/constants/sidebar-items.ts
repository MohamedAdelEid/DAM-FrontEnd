import { Type } from '@angular/core';
import {
  LucideGrid3x3,
  LucideLayoutDashboard,
  LucideLogOut,
  LucidePackage,
  LucideSettings,
  LucideShoppingCart,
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
    { id: 'orders', label: 'Orders', href: ROUTES.DASHBOARD.ORDERS, icon: LucideShoppingCart },
    { id: 'customers', label: 'Customers', href: ROUTES.DASHBOARD.CUSTOMERS, icon: LucideUsers },
  ],
  secondary: [
    { id: 'settings', label: 'Settings', href: ROUTES.DASHBOARD.SETTINGS, icon: LucideSettings },
    { id: 'logout', label: 'Sign out', icon: LucideLogOut, danger: true },
  ],
};
