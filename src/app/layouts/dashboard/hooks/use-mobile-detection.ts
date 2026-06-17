import { DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent } from 'rxjs';
import { debounceTime, startWith } from 'rxjs/operators';

const MOBILE_BREAKPOINT = 1024;

export function useMobileDetection(): ReturnType<typeof signal<boolean>> {
  const destroyRef = inject(DestroyRef);
  const isMobile = signal(typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false);

  if (typeof window !== 'undefined') {
    fromEvent(window, 'resize')
      .pipe(startWith(null), debounceTime(100), takeUntilDestroyed(destroyRef))
      .subscribe(() => {
        isMobile.set(window.innerWidth < MOBILE_BREAKPOINT);
      });
  }

  return isMobile;
}
