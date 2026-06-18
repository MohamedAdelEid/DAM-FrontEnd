export interface TableColumn<T> {
  key: string;
  header: string;
  cell?: (row: T) => string;
  className?: string;
}
