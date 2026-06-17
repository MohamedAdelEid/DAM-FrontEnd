import { Component, computed, input, output } from '@angular/core';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';
import { cn } from '@shared/utils/cn';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [LucideChevronLeft, LucideChevronRight],
  template: `
    <div class="flex min-w-0 max-w-full flex-col gap-3 text-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
      @if (totalItems() !== undefined) {
        <p class="shrink-0 text-center text-muted-foreground sm:text-start">
          Showing
          <span class="font-medium text-foreground">{{ startItem() }}-{{ endItem() }}</span>
          of
          <span class="font-medium text-foreground">{{ totalItems() }}</span>
          {{ itemLabel() }}
        </p>
      }

      <div class="flex min-w-0 w-full flex-col items-stretch gap-3 sm:ms-auto sm:w-auto sm:flex-row sm:items-center sm:justify-end sm:gap-3">
        <div class="flex shrink-0 items-center justify-center gap-2 sm:justify-end">
          <span class="text-muted-foreground whitespace-nowrap">Rows:</span>
          <select
            class="h-9 rounded-lg border border-border bg-card px-2 text-sm"
            [value]="pageSize()"
            (change)="onPageSizeSelect($event)"
          >
            @for (size of pageSizeOptions(); track size) {
              <option [value]="size">{{ size }}</option>
            }
          </select>
        </div>

        <div class="flex min-w-0 w-full items-center justify-center gap-0.5 sm:w-auto sm:justify-end sm:gap-1">
          <button
            type="button"
            (click)="pageChange.emit(currentPage() - 1)"
            [disabled]="currentPage() === 1"
            class="flex shrink-0 items-center gap-1 rounded-lg border border-border px-2 py-1.5 text-sm transition-colors sm:px-3 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-muted"
          >
            <svg lucideChevronLeft class="h-4 w-4 shrink-0"></svg>
            <span class="hidden sm:inline">Previous</span>
          </button>

          <div class="flex min-w-0 max-w-full items-center justify-center gap-0.5 overflow-x-auto px-0.5 py-1 sm:max-w-none sm:flex-wrap">
            @for (page of pageNumbers(); track page === '...' ? 'ellipsis-' + $index : page) {
              @if (page === '...') {
                <span class="shrink-0 px-1.5 text-muted-foreground sm:px-2">...</span>
              } @else {
                <button
                  type="button"
                  (click)="pageChange.emit(page)"
                  [class]="pageButtonClass(page)"
                >
                  {{ page }}
                </button>
              }
            }
          </div>

          <button
            type="button"
            (click)="pageChange.emit(currentPage() + 1)"
            [disabled]="currentPage() === totalPages()"
            class="flex shrink-0 items-center gap-1 rounded-lg border border-border px-2 py-1.5 text-sm transition-colors sm:px-3 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-muted"
          >
            <span class="hidden sm:inline">Next</span>
            <svg lucideChevronRight class="h-4 w-4 shrink-0"></svg>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class PaginationComponent {
  readonly currentPage = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageSizeOptions = input<number[]>([10, 25, 50]);
  readonly totalItems = input<number>();
  readonly itemLabel = input('items');

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  protected readonly startItem = computed(() => {
    const total = this.totalItems() ?? 0;
    if (total === 0) return 0;
    return (this.currentPage() - 1) * this.pageSize() + 1;
  });

  protected readonly endItem = computed(() => {
    const total = this.totalItems() ?? 0;
    return Math.min(this.currentPage() * this.pageSize(), total);
  });

  protected readonly pageNumbers = computed((): (number | '...')[] => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: (number | '...')[] = [];

    if (total <= 5) {
      for (let i = 1; i <= total; i++) pages.push(i);
    } else if (current <= 3) {
      pages.push(1, 2, 3, 4, '...', total);
    } else if (current >= total - 2) {
      pages.push(1, '...', total - 3, total - 2, total - 1, total);
    } else {
      pages.push(1, '...', current - 1, current, current + 1, '...', total);
    }
    return pages;
  });

  protected pageButtonClass(page: number): string {
    return cn(
      'flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg text-sm font-medium transition-colors',
      this.currentPage() === page
        ? 'bg-primary text-primary-foreground'
        : 'cursor-pointer border border-border text-foreground hover:bg-muted',
    );
  }

  protected onPageSizeSelect(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    this.pageSizeChange.emit(value);
    this.pageChange.emit(1);
  }
}
