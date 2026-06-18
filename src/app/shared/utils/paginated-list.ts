import { DestroyRef, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { debounceTime, Subject } from 'rxjs';
import { ListQueryParams, PaginatedResponse } from '@core/models/catalog.models';

export interface PaginatedListOptions<T> {
  destroyRef: DestroyRef;
  fetch: (params: ListQueryParams) => Observable<PaginatedResponse<T>>;
  initialPageSize?: number;
  debounceMs?: number;
  getExtraParams?: () => Record<string, string | number | boolean | undefined>;
}

export function setupPaginatedList<T>(options: PaginatedListOptions<T>) {
  const {
    destroyRef,
    fetch,
    initialPageSize = 10,
    debounceMs = 300,
    getExtraParams,
  } = options;

  const items = signal<T[]>([]);
  const loading = signal(true);
  const search = signal('');
  const currentPage = signal(1);
  const pageSize = signal(initialPageSize);
  const totalPages = signal(1);
  const totalItems = signal(0);

  const searchSubject = new Subject<string>();

  const load = () => {
    loading.set(true);
    fetch({
      page: currentPage(),
      page_size: pageSize(),
      ...(search() && { search: search() }),
      ...(getExtraParams?.() ?? {}),
    })
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe({
        next: (res) => {
          items.set(res.results);
          totalItems.set(res.count);
          totalPages.set(Math.max(1, Math.ceil(res.count / pageSize())));
          loading.set(false);
        },
        error: () => loading.set(false),
      });
  };

  searchSubject.pipe(debounceTime(debounceMs), takeUntilDestroyed(destroyRef)).subscribe((q) => {
    search.set(q);
    currentPage.set(1);
    load();
  });

  return {
    items,
    loading,
    search,
    currentPage,
    pageSize,
    totalPages,
    totalItems,
    load,
    onSearchChange: (value: string) => searchSubject.next(value),
    onPageChange: (page: number) => {
      currentPage.set(page);
      load();
    },
    onPageSizeChange: (size: number) => {
      pageSize.set(size);
      currentPage.set(1);
      load();
    },
    resetPage: () => currentPage.set(1),
  };
}
