import { NgComponentOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { Type } from '@angular/core';

@Component({
  selector: 'app-sidebar-icon',
  standalone: true,
  imports: [NgComponentOutlet],
  template: `<ng-container *ngComponentOutlet="icon(); inputs: iconInputs" />`,
})
export class SidebarIconComponent {
  readonly icon = input.required<Type<unknown>>();
  protected readonly iconInputs = { class: 'w-6 h-6 shrink-0' };
}
