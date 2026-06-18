import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, contentChildren, input, TemplateRef } from '@angular/core';
import { TableColumn } from './data-table.types';
import { TableCellTemplateDirective } from './table-cell.directive';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [NgTemplateOutlet],
  template: `
    <div class="bg-card border-0 rounded-none overflow-hidden">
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
                <th class="text-left px-5 py-3.5 text-muted-foreground font-medium whitespace-nowrap w-[1%]">Actions</th>
              }
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            @if (data().length) {
              @for (row of data(); track trackBy()(row, $index)) {
                <tr class="hover:bg-muted/30 transition-colors">
                  @for (col of columns(); track col.key) {
                    <td class="text-left px-5 py-4 text-foreground align-middle" [class]="col.className ?? ''">
                      @if (getCellTemplate(col.key); as cellTpl) {
                        <ng-container *ngTemplateOutlet="cellTpl; context: { $implicit: row }" />
                      } @else {
                        {{ col.cell ? col.cell(row) : '' }}
                      }
                    </td>
                  }
                  @if (actionsTemplate(); as actions) {
                    <td class="text-left px-5 py-4 align-middle whitespace-nowrap">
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
  readonly cellTemplates = contentChildren(TableCellTemplateDirective);

  protected getCellTemplate(key: string): TemplateRef<{ $implicit: unknown }> | null {
    return this.cellTemplates().find((t) => t.columnKey() === key)?.template ?? null;
  }
}
