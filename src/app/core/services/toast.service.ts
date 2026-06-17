import { Injectable, inject } from '@angular/core';
import { Sileo } from 'sileo-angular';

export interface ToastOptions {
  title: string;
  description?: string;
  duration?: number | null;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly sileo = inject(Sileo);

  success(options: ToastOptions): void {
    this.sileo.success(options);
  }

  error(options: ToastOptions): void {
    this.sileo.error(options);
  }

  warning(options: ToastOptions): void {
    this.sileo.warning(options);
  }

  info(options: ToastOptions): void {
    this.sileo.info(options);
  }
}
