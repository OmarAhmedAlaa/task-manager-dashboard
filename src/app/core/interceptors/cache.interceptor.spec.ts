import { HttpClient, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { cacheInterceptor, clearHttpCache, getHttpCacheSize } from './cache.interceptor';

describe('cacheInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    clearHttpCache();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([cacheInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    clearHttpCache();
  });

  it('caches GET responses and serves subsequent requests from cache', () => {
    let firstRes: unknown;
    let secondRes: unknown;

    http.get('/api/tasks').subscribe((res) => (firstRes = res));
    const req = httpTesting.expectOne('/api/tasks');
    req.flush({ tasks: [{ id: '1' }] });

    expect(getHttpCacheSize()).toBe(1);

    http.get('/api/tasks').subscribe((res) => (secondRes = res));
    httpTesting.expectNone('/api/tasks');

    expect(firstRes).toEqual({ tasks: [{ id: '1' }] });
    expect(secondRes).toEqual({ tasks: [{ id: '1' }] });
  });

  it('bypasses cache when X-Skip-Cache header is present', () => {
    const headers = new HttpHeaders({ 'X-Skip-Cache': 'true' });
    http.get('/api/tasks', { headers }).subscribe();
    const req = httpTesting.expectOne('/api/tasks');
    req.flush({ tasks: [] });

    expect(getHttpCacheSize()).toBe(0);
  });

  it('invalidates API cache after mutating requests', () => {
    http.get('/api/tasks').subscribe();
    httpTesting.expectOne('/api/tasks').flush({ tasks: [] });
    expect(getHttpCacheSize()).toBe(1);

    http.post('/api/tasks', { title: 'New' }).subscribe();
    httpTesting.expectOne('/api/tasks').flush({ id: '2' });

    expect(getHttpCacheSize()).toBe(0);
  });
});
