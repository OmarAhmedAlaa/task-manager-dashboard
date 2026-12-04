import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { catchError, Observable, retry, throwError, timer } from 'rxjs';

const MAX_RETRIES = 2;
const BASE_DELAY_MS = 300;

/**
 * Functional HTTP interceptor providing exponential backoff retries for transient
 * server/network errors and normalized error messages.
 */
export const errorRetryInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  return next(req).pipe(
    retry({
      count: MAX_RETRIES,
      delay: (error: HttpErrorResponse, retryCount: number) => {
        // Do not retry client-side 4xx errors (except 408 timeout / 429 rate limit)
        if (
          error.status >= 400 &&
          error.status < 500 &&
          error.status !== 408 &&
          error.status !== 429
        ) {
          return throwError(() => error);
        }
        return timer(BASE_DELAY_MS * Math.pow(2, retryCount - 1));
      },
    }),
    catchError((error: HttpErrorResponse) => {
      const message = formatHttpError(error);
      return throwError(() => new Error(message));
    }),
  );
};

function formatHttpError(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Network error: Unable to reach the server. Please check your connection.';
  }
  if (error.error && typeof error.error === 'object' && 'message' in error.error) {
    return String((error.error as { message: string }).message);
  }
  if (error.status === 404) {
    return 'The requested resource was not found.';
  }
  if (error.status >= 500) {
    return 'A server error occurred. Please try again shortly.';
  }
  return error.message || 'An unexpected HTTP error occurred.';
}
