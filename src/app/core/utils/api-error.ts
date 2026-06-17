import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorBody } from '@core/models/auth.models';

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (!(error instanceof HttpErrorResponse)) {
    return error instanceof Error ? error.message : fallback;
  }

  const body = error.error as ApiErrorBody | string | null;

  if (!body) {
    return fallback;
  }

  if (typeof body === 'string') {
    return body;
  }

  if (body.detail) {
    return Array.isArray(body.detail) ? body.detail.join(' ') : body.detail;
  }

  const fieldMessages = Object.entries(body)
    .filter(([key]) => key !== 'detail')
    .flatMap(([, value]) => {
      if (Array.isArray(value)) return value.map(String);
      if (typeof value === 'string') return [value];
      return [];
    });

  if (fieldMessages.length > 0) {
    return fieldMessages.join(' ');
  }

  return fallback;
}
