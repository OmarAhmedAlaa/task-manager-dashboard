import { TestBed } from '@angular/core/testing';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  let service: I18nService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I18nService);
  });

  it('defaults to English translations', () => {
    expect(service.locale()).toBe('en');
    expect(service.t('app.title')).toBe('Task Manager');
  });

  it('switches to Spanish translations', () => {
    service.setLocale('es');
    expect(service.locale()).toBe('es');
    expect(service.t('app.title')).toBe('Gestor de Tareas');
  });

  it('falls back to key when translation is missing', () => {
    expect(service.t('unknown.key')).toBe('unknown.key');
  });
});
