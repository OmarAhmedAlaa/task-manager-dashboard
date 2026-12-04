import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { cacheInterceptor } from './core/interceptors/cache.interceptor';
import { errorRetryInterceptor } from './core/interceptors/error-retry.interceptor';
import { mockApiInterceptor } from './core/interceptors/mock-api.interceptor';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(
      withInterceptors([cacheInterceptor, errorRetryInterceptor, mockApiInterceptor]),
    ),
  ],
};
