import { Component, input, output } from '@angular/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-confirm-delete-modal',
  standalone: true,
  imports: [HlmButtonImports],
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" (click)="onCancel()"></div>
        <div class="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
          <h3 class="text-lg font-bold text-foreground">{{ title() }}</h3>
          <p class="mt-2 text-sm text-muted-foreground leading-relaxed">{{ description() }}</p>
          <div class="mt-6 flex justify-end gap-3">
            <button hlmBtn variant="outline" type="button" (click)="onCancel()" [disabled]="loading()">
              Cancel
            </button>
            <button
              hlmBtn
              variant="destructive"
              type="button"
              (click)="confirm.emit()"
              [disabled]="loading()"
            >
              @if (loading()) {
                Deleting...
              } @else {
                Delete
              }
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDeleteModalComponent {
  readonly open = input(false);
  readonly title = input('Confirm delete');
  readonly description = input('');
  readonly loading = input(false);

  readonly confirm = output<void>();
  readonly cancelled = output<void>();

  protected onCancel(): void {
    if (this.loading()) return;
    this.cancelled.emit();
  }
}
