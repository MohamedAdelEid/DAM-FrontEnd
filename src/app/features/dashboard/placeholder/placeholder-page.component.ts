import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-placeholder-page',
  standalone: true,
  template: `
    <div class="rounded-xl border border-dashed border-border bg-card p-10 text-center">
      <h1 class="text-xl font-bold">{{ title }}</h1>
      <p class="text-muted-foreground mt-2">This page is under development and will be connected to the API soon.</p>
    </div>
  `,
})
export class PlaceholderPageComponent {
  private readonly route = inject(ActivatedRoute);
  title = this.route.snapshot.data['title'] ?? 'Coming soon';
}
