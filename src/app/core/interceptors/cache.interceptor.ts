import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

interface CacheEntry {
  response: HttpResponse<unknown>;
  expiresAt: number;
}

const DEFAULT_CACHE_TTL_MS = 30_000;
const responseCache = new Map<string, CacheEntry>();

/**
 * Clears all cached HTTP responses. Useful on data reset or in unit tests.
 */
export function clearHttpCache(): void {
  responseCache.clear();
}

/**
 * Returns the current number of active cached entries.
 */
export function getHttpCacheSize(): number {
  const now = Date.now();
  for (const [key, entry] of responseCache.entries()) {
    if (entry.expiresAt <= now) {
      responseCache.delete(key);
    }
  }
  return responseCache.size;
}

/**
 * Functional HTTP interceptor that caches GET requests in memory with a TTL
 * and invalidates related cache entries on mutating requests.
 */
export const cacheInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> => {
  if (req.method !== 'GET') {
    return next(req).pipe(
      tap((event) => {
        if (event instanceof HttpResponse) {
          // Invalidate all API cache entries after any successful mutation
          for (const key of responseCache.keys()) {
            if (key.includes('/api/')) {
              responseCache.delete(key);
            }
          }
        }
      }),
    );
  }

  // Skip cache when explicitly bypassed via header
  if (req.headers.has('X-Skip-Cache')) {
    return next(req);
  }

  const cached = responseCache.get(req.urlWithParams);
  if (cached && cached.expiresAt > Date.now()) {
    return of(cached.response.clone());
  }

  if (cached) {
    responseCache.delete(req.urlWithParams);
  }

  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse && event.status === 200) {
        responseCache.set(req.urlWithParams, {
          response: event.clone(),
          expiresAt: Date.now() + DEFAULT_CACHE_TTL_MS,
        });
      }
    }),
  );
};
