import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SileoToaster } from 'sileo-angular';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SileoToaster],
  template: `
    <router-outlet />
    <sileo-toaster position="top-center" theme="light" />
  `,
})
export class App {}
