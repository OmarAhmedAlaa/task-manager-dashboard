import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  it('defaults to light mode and toggles to dark mode', () => {
    expect(service.mode()).toBe('light');
    service.toggle();
    TestBed.flushEffects();
    expect(service.mode()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('sets mode explicitly', () => {
    service.setMode('dark');
    expect(service.mode()).toBe('dark');
    service.setMode('light');
    expect(service.mode()).toBe('light');
  });
});
