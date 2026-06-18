import { TableColumn } from '@shared/components/dashboard';
import { Category } from '@core/models/catalog.models';

export const CATEGORY_COLUMNS: TableColumn<Category>[] = [
  { key: 'name', header: 'Name', cell: (r) => r.name },
  { key: 'slug', header: 'Slug', cell: (r) => r.slug },
  { key: 'products', header: 'Products', cell: (r) => String(r.product_count), className: 'tabular-nums' },
  { key: 'status', header: 'Status' },
];
