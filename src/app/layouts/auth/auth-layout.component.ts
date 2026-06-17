import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-background" dir="ltr">
      <div
        class="pointer-events-none absolute w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] md:w-[379px] md:h-[379px] rounded-full bg-primary -top-[100px] -right-[100px] sm:top-0 sm:-right-[150px] md:-right-[200px] blur-[150px] sm:blur-[200px] md:blur-[250px] opacity-70 sm:opacity-100"
      ></div>
      <div
        class="pointer-events-none absolute w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] md:w-[379px] md:h-[379px] rounded-full bg-accent -bottom-[150px] -left-[100px] sm:-bottom-[200px] sm:left-0 md:-bottom-[300px] blur-[150px] sm:blur-[200px] md:blur-[250px] opacity-50 sm:opacity-70"
      ></div>
      <router-outlet />
    </div>
  `,
})
export class AuthLayoutComponent {}
