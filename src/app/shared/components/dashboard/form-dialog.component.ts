import { Component, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { LucideX } from '@lucide/angular';

@Component({
  selector: 'app-form-dialog',
  standalone: true,
  imports: [HlmButtonImports, LucideX],
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" (click)="onClose()"></div>
        <div
          class="relative w-full rounded-xl border border-border bg-card shadow-xl max-h-[90vh] overflow-y-auto"
          [class]="maxWidthClass()"
        >
          <div class="flex items-start justify-between gap-4 border-b border-border px-6 py-4">
            <div>
              <h3 class="text-lg font-bold text-foreground">{{ title() }}</h3>
              @if (description()) {
                <p class="text-sm text-muted-foreground mt-1">{{ description() }}</p>
              }
            </div>
            <button type="button" class="p-2 rounded-lg hover:bg-muted text-muted-foreground" (click)="onClose()" [disabled]="saving()">
              <svg lucideX class="w-4 h-4"></svg>
            </button>
          </div>
          <div class="px-6 py-5">
            <ng-content />
          </div>
          @if (showFooter()) {
            <div class="flex justify-end gap-3 border-t border-border px-6 py-4">
              <button hlmBtn variant="outline" type="button" (click)="onClose()" [disabled]="saving()">Cancel</button>
              <button hlmBtn type="button" (click)="save.emit()" [disabled]="saving() || saveDisabled()">
                @if (saving()) {
                  Saving...
                } @else {
                  {{ saveLabel() }}
                }
              </button>
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class FormDialogComponent {
  readonly open = input(false);
  readonly title = input.required<string>();
  readonly description = input('');
  readonly saving = input(false);
  readonly saveDisabled = input(false);
  readonly saveLabel = input('Save');
  readonly showFooter = input(true);
  readonly size = input<'sm' | 'md' | 'lg'>('md');

  readonly save = output<void>();
  readonly closed = output<void>();

  protected maxWidthClass(): string {
    switch (this.size()) {
      case 'sm':
        return 'max-w-md';
      case 'lg':
        return 'max-w-2xl';
      default:
        return 'max-w-lg';
    }
  }

  protected onClose(): void {
    if (this.saving()) return;
    this.closed.emit();
  }
}
