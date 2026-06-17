import { Component, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [HlmButtonImports],
  template: `
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-foreground">{{ title() }}</h1>
        @if (description()) {
          <p class="text-muted-foreground mt-1">{{ description() }}</p>
        }
      </div>
      @if (actionLabel()) {
        <button hlmBtn type="button" (click)="actionClick.emit()" class="shrink-0">
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly actionLabel = input<string>('');
  readonly actionClick = output<void>();
}
