import { DOCUMENT } from '@angular/common';
import { effect, inject, Injectable, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'tm_theme_mode';

/**
 * Signal-based theme service supporting light and dark modes.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly _mode = signal<ThemeMode>(this.readInitialTheme());

  readonly mode = this._mode.asReadonly();

  constructor() {
    effect(() => {
      const current = this._mode();
      this.document.documentElement.setAttribute('data-theme', current);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, current);
      } catch {
        // Ignore storage errors
      }
    });
  }

  toggle(): void {
    this._mode.update((m) => (m === 'light' ? 'dark' : 'light'));
  }

  setMode(mode: ThemeMode): void {
    this._mode.set(mode);
  }

  private readInitialTheme(): ThemeMode {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        return stored;
      }
    } catch {
      // Ignore
    }
    return 'light';
  }
}
