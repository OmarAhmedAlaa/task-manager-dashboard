import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { errorRetryInterceptor } from './error-retry.interceptor';

describe('errorRetryInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorRetryInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('does not retry 404 client errors and formats a friendly message', () => {
    let errorMessage = '';
    http.get('/api/tasks/missing').subscribe({
      error: (err: Error) => {
        errorMessage = err.message;
      },
    });

    const req = httpTesting.expectOne('/api/tasks/missing');
    req.flush('Not Found', { status: 404, statusText: 'Not Found' });

    expect(errorMessage).toBe('The requested resource was not found.');
  });

  it('extracts custom server error message when provided', () => {
    let errorMessage = '';
    http.post('/api/tasks', {}).subscribe({
      error: (err: Error) => {
        errorMessage = err.message;
      },
    });

    const req = httpTesting.expectOne('/api/tasks');
    req.flush({ message: 'Validation failed' }, { status: 400, statusText: 'Bad Request' });

    expect(errorMessage).toBe('Validation failed');
  });
});
