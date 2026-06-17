import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, input, TemplateRef } from '@angular/core';
import { TableColumn } from './data-table.types';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: `
    <div class="bg-card border border-border rounded-xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-muted/40 border-b border-border">
              @for (col of columns(); track col.key) {
                <th
                  class="text-left px-5 py-3.5 text-muted-foreground font-medium whitespace-nowrap"
                  [class]="col.className ?? ''"
                >
                  {{ col.header }}
                </th>
              }
              @if (actionsTemplate()) {
                <th class="text-left px-5 py-3.5 text-muted-foreground font-medium whitespace-nowrap">Actions</th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            @if (data().length) {
              @for (row of data(); track trackBy()(row, $index)) {
                <tr class="hover:bg-muted/30 transition-colors">
                  @for (col of columns(); track col.key) {
                    <td class="text-left px-5 py-4 text-foreground" [class]="col.className ?? ''">
                      {{ col.cell(row) }}
                    </td>
                  }
                  @if (actionsTemplate(); as actions) {
                    <td class="text-left px-5 py-4">
                      <ng-container *ngTemplateOutlet="actions; context: { $implicit: row }" />
                    </td>
                  }
                </tr>
              }
            } @else {
              <tr>
                <td
                  [attr.colspan]="columns().length + (actionsTemplate() ? 1 : 0)"
                  class="h-32 text-center text-muted-foreground"
                >
                  {{ emptyMessage() }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class DataTableComponent<T> {
  readonly columns = input.required<TableColumn<T>[]>();
  readonly data = input.required<T[]>();
  readonly emptyMessage = input('No results found');
  readonly trackBy = input<(row: T, index: number) => unknown>((row: T) => row);
  readonly actionsTemplate = contentChild('actions', { read: TemplateRef });
}
