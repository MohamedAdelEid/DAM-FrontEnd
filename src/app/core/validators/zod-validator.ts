import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { z, ZodType } from 'zod';

export function zodValidator<T extends ZodType>(schema: T): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control instanceof FormGroup ? control.getRawValue() : control.value;
    const result = schema.safeParse(value);

    if (result.success) {
      if (control instanceof FormGroup) {
        clearZodErrors(control);
      }
      return null;
    }

    if (control instanceof FormGroup) {
      applyZodErrors(control, result.error);
      return { zod: true };
    }

    return { zod: result.error.issues[0]?.message ?? 'Invalid value' };
  };
}

function applyZodErrors(group: FormGroup, error: z.ZodError): void {
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== 'string') continue;
    const control = group.get(field);
    if (!control) continue;
    control.setErrors({ ...(control.errors ?? {}), zod: issue.message });
    control.markAsTouched();
  }
}

function clearZodErrors(group: FormGroup): void {
  for (const key of Object.keys(group.controls)) {
    const control = group.get(key);
    if (!control?.errors?.['zod']) continue;
    const { zod: _zod, ...rest } = control.errors;
    control.setErrors(Object.keys(rest).length ? rest : null);
  }
}

export function getZodError(control: AbstractControl | null): string | null {
  const error = control?.errors?.['zod'];
  return typeof error === 'string' ? error : null;
}
