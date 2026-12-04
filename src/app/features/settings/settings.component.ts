import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { clearHttpCache, getHttpCacheSize } from '../../core/interceptors/cache.interceptor';
import { I18nService, SupportedLocale } from '../../core/services/i18n.service';
import { TaskStoreService } from '../../core/services/task-store.service';
import { ThemeService } from '../../core/services/theme.service';

/**
 * Application Settings page for theme, i18n language, cache, and mock data reset.
 */
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="settings-page tm-fade-in">
      <header>
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Configure appearance, language, HTTP cache, and mock API state.</p>
      </header>

      <div class="settings-card">
        <div class="setting-row">
          <div>
            <h2 class="setting-title">Color Theme</h2>
            <p class="setting-desc">Switch between light and dark surface themes.</p>
          </div>
          <button mat-stroked-button color="primary" type="button" (click)="theme.toggle()">
            Current: {{ theme.mode() === 'light' ? 'Light Mode' : 'Dark Mode' }}
          </button>
        </div>

        <div class="setting-row">
          <div>
            <h2 class="setting-title">Language (i18n)</h2>
            <p class="setting-desc">Select UI translation locale.</p>
          </div>
          <div class="btn-group">
            <button
              mat-stroked-button
              type="button"
              [color]="i18n.locale() === 'en' ? 'primary' : undefined"
              (click)="setLocale('en')"
            >
              English
            </button>
            <button
              mat-stroked-button
              type="button"
              [color]="i18n.locale() === 'es' ? 'primary' : undefined"
              (click)="setLocale('es')"
            >
              Español
            </button>
          </div>
        </div>

        <div class="setting-row">
          <div>
            <h2 class="setting-title">HTTP Response Cache</h2>
            <p class="setting-desc">Active cached entries: {{ cacheSize() }}</p>
          </div>
          <button mat-stroked-button type="button" (click)="clearCache()">Clear Cache</button>
        </div>

        <div class="setting-row">
          <div>
            <h2 class="setting-title">Reset Mock Data</h2>
            <p class="setting-desc">
              Restore tasks and statistics from the generated JSON seed files.
            </p>
          </div>
          <button mat-flat-button color="warn" type="button" (click)="resetData()">
            Reset Data
          </button>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .settings-page {
        display: flex;
        flex-direction: column;
        gap: 24px;
        max-width: 780px;
      }

      .page-title {
        margin: 0;
        font-size: 20px;
        font-weight: 700;
      }

      .page-subtitle {
        margin: 4px 0 0;
        font-size: 13px;
        color: var(--tm-text-secondary);
      }

      .settings-card {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-sm);
        padding: 20px 24px;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .setting-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding-bottom: 16px;
        border-bottom: 1px solid var(--tm-border);
      }

      .setting-row:last-child {
        padding-bottom: 0;
        border-bottom: none;
      }

      .setting-title {
        margin: 0;
        font-size: 15px;
        font-weight: 600;
      }

      .setting-desc {
        margin: 3px 0 0;
        font-size: 12.5px;
        color: var(--tm-text-secondary);
      }

      .btn-group {
        display: flex;
        gap: 8px;
      }
    `,
  ],
})
export class SettingsComponent {
  readonly theme = inject(ThemeService);
  readonly i18n = inject(I18nService);
  private readonly store = inject(TaskStoreService);
  private readonly snackBar = inject(MatSnackBar);

  readonly cacheSize = signal(getHttpCacheSize());

  setLocale(locale: SupportedLocale): void {
    this.i18n.setLocale(locale);
    this.snackBar.open(`Language switched to ${locale.toUpperCase()}`, 'Dismiss', {
      duration: 2000,
    });
  }

  clearCache(): void {
    clearHttpCache();
    this.cacheSize.set(getHttpCacheSize());
    this.snackBar.open('HTTP response cache cleared', 'Dismiss', { duration: 2000 });
  }

  async resetData(): Promise<void> {
    clearHttpCache();
    await this.store.resetAllData();
    this.cacheSize.set(getHttpCacheSize());
    this.snackBar.open('Mock data reset to initial JSON seed', 'Dismiss', { duration: 2500 });
  }
}
