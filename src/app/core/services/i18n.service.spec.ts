import { TestBed } from '@angular/core/testing';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  let service: I18nService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I18nService);
  });

  it('defaults to English translations', () => {
    TestBed.flushEffects();
    expect(service.locale()).toBe('en');
    expect(service.t('app.title')).toBe('Task Manager');
    expect(document.documentElement.lang).toBe('en');
  });

  it('switches to Danish translations', () => {
    service.setLocale('da');
    TestBed.flushEffects();
    expect(service.locale()).toBe('da');
    expect(service.t('app.title')).toBe('Opgavestyring');
    expect(document.documentElement.lang).toBe('da');
    expect(document.documentElement.dir).toBe('ltr');
  });

  it('falls back to key when translation is missing', () => {
    expect(service.t('unknown.key')).toBe('unknown.key');
  });
});
