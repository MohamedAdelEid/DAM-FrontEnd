import { Component, input, output } from '@angular/core';
import { LucideSearch, LucideX } from '@lucide/angular';
import { HlmInputImports } from '@spartan-ng/helm/input';

@Component({
  selector: 'app-table-toolbar',
  standalone: true,
  imports: [HlmInputImports, LucideSearch, LucideX],
  template: `
    <div class="flex flex-wrap items-end gap-4 px-5 py-4 border-b border-border bg-card rounded-t-xl">
      <div class="flex flex-col gap-1.5 flex-1 min-w-[200px]">
        <label class="text-xs text-muted-foreground font-medium">Search</label>
        <div class="relative">
          <svg lucideSearch class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"></svg>
          <input
            hlmInput
            type="text"
            [placeholder]="placeholder()"
            [value]="search()"
            (input)="onSearch($event)"
            class="pl-9 pr-9 h-11"
          />
          @if (search()) {
            <button
              type="button"
              (click)="searchChange.emit('')"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <svg lucideX class="w-4 h-4"></svg>
            </button>
          }
        </div>
      </div>
      <ng-content />
    </div>
  `,
})
export class TableToolbarComponent {
  readonly search = input('');
  readonly placeholder = input('Search...');
  readonly searchChange = output<string>();

  protected onSearch(event: Event): void {
    this.searchChange.emit((event.target as HTMLInputElement).value);
  }
}
