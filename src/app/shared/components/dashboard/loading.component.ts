import { Component, input } from '@angular/core';
import { LucideLoader2 } from '@lucide/angular';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [LucideLoader2],
  template: `
    <div class="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
      <svg lucideLoader2 class="w-8 h-8 animate-spin text-primary"></svg>
      <p class="text-sm">{{ message() }}</p>
    </div>
  `,
})
export class LoadingComponent {
  readonly message = input('Loading...');
}
