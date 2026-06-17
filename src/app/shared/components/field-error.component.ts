import { Component, input } from '@angular/core';

@Component({
  selector: 'app-field-error',
  standalone: true,
  template: `
    @if (message()) {
      <p class="text-sm text-destructive mt-1.5">{{ message() }}</p>
    }
  `,
})
export class FieldErrorComponent {
  readonly message = input<string | null>(null);
}
