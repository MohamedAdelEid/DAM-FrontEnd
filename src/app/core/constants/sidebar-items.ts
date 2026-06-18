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
import { UserRole } from '@core/models/auth.models';
import { ROUTES } from './routes';

export interface SidebarItem {
  id: string;
  label: string;
  href?: string;
  icon: Type<unknown>;
  danger?: boolean;
  roles?: UserRole[];
}

export interface SidebarItems {
  main: SidebarItem[];
  secondary: SidebarItem[];
}

const ALL_ROLES: UserRole[] = ['admin', 'seller', 'customer'];

export const adminSidebarItems: SidebarItems = {
  main: [
    { id: 'dashboard', label: 'Dashboard', href: ROUTES.DASHBOARD.HOME, icon: LucideLayoutDashboard, roles: ALL_ROLES },
    { id: 'products', label: 'Products', href: ROUTES.DASHBOARD.PRODUCTS, icon: LucidePackage, roles: ['admin'] },
    { id: 'my-products', label: 'My products', href: ROUTES.DASHBOARD.MY_PRODUCTS, icon: LucidePackage, roles: ['seller'] },
    { id: 'my-orders', label: 'My orders', href: ROUTES.DASHBOARD.MY_ORDERS, icon: LucideShoppingCart, roles: ['seller'] },
    { id: 'store', label: 'My store', href: ROUTES.DASHBOARD.STORE, icon: LucideStore, roles: ['seller'] },
    { id: 'categories', label: 'Categories', href: ROUTES.DASHBOARD.CATEGORIES, icon: LucideGrid3x3, roles: ['admin'] },
    { id: 'banners', label: 'Banners', href: ROUTES.DASHBOARD.BANNERS, icon: LucideImage, roles: ['admin'] },
    { id: 'sellers', label: 'Sellers', href: ROUTES.DASHBOARD.SELLERS, icon: LucideStore, roles: ['admin'] },
    { id: 'orders', label: 'Orders', href: ROUTES.DASHBOARD.ORDERS, icon: LucideShoppingCart, roles: ['admin'] },
    { id: 'carts', label: 'Carts', href: ROUTES.DASHBOARD.CARTS, icon: LucideShoppingBag, roles: ['admin'] },
    { id: 'customers', label: 'Customers', href: ROUTES.DASHBOARD.CUSTOMERS, icon: LucideUsers, roles: ['admin'] },
  ],
  secondary: [
    { id: 'settings', label: 'Profile', href: ROUTES.DASHBOARD.SETTINGS, icon: LucideSettings, roles: ALL_ROLES },
    { id: 'logout', label: 'Sign out', icon: LucideLogOut, danger: true, roles: ALL_ROLES },
  ],
};

function canSeeItem(item: SidebarItem, role: UserRole | undefined): boolean {
  if (!item.roles?.length) return true;
  return !!role && item.roles.includes(role);
}

export function getSidebarItemsForRole(role: UserRole | undefined): SidebarItems {
  return {
    main: adminSidebarItems.main.filter((item) => canSeeItem(item, role)),
    secondary: adminSidebarItems.secondary.filter((item) => canSeeItem(item, role)),
  };
}
