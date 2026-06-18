import { NgComponentOutlet } from '@angular/common';
import { Component, input, Type } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [NgComponentOutlet],
  template: `
    <div class="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div class="flex items-center justify-between gap-4">
        <div class="min-w-0">
          <p class="text-sm text-muted-foreground">{{ label() }}</p>
          <p class="text-2xl font-bold mt-1 truncate">{{ value() }}</p>
          @if (hint()) {
            <p class="text-xs text-muted-foreground mt-1">{{ hint() }}</p>
          }
        </div>
        @if (icon()) {
          <div [class]="'w-11 h-11 shrink-0 rounded-lg flex items-center justify-center ' + iconColor()">
            <ng-container *ngComponentOutlet="icon()!; inputs: iconInputs" />
          </div>
        }
      </div>
    </div>
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly hint = input('');
  readonly icon = input<Type<unknown> | null>(null);
  readonly iconColor = input('bg-primary/10 text-primary');

  protected readonly iconInputs = { class: 'w-5 h-5' };
}
