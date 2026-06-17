import { Component, output } from '@angular/core';
import { NgmMotionDirective } from '@scripttype/ng-motion';

@Component({
  selector: 'app-mobile-overlay',
  standalone: true,
  imports: [NgmMotionDirective],
  template: `
    <div
      ngmMotion
      [initial]="{ opacity: 0 }"
      [animate]="{ opacity: 1 }"
      [exit]="{ opacity: 0 }"
      class="fixed inset-0 bg-black/50 z-40 lg:hidden"
      (click)="closed.emit()"
      aria-hidden="true"
    ></div>
  `,
})
export class MobileOverlayComponent {
  readonly closed = output<void>();
}
