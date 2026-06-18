import { Directive, input, TemplateRef } from '@angular/core';

@Directive({
  selector: 'ng-template[appTableCell]',
  standalone: true,
})
export class TableCellTemplateDirective {
  readonly columnKey = input.required<string>({ alias: 'appTableCell' });

  constructor(readonly template: TemplateRef<{ $implicit: unknown }>) {}
}
