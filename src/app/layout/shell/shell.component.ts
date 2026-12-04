import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CreateTaskDto } from '../../core/models';
import { I18nService } from '../../core/services/i18n.service';
import { TaskStoreService } from '../../core/services/task-store.service';
import { TaskFormDialogComponent } from '../../features/dashboard/task-form-dialog/task-form-dialog.component';

/**
 * Application shell providing the sticky top header, responsive sidebar navigation,
 * global task search, and notification popover matching the Figma design.
 */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="shell">
      <header class="header">
        <div class="header__left">
          <button
            type="button"
            class="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            (click)="mobileNavOpen.set(!mobileNavOpen())"
          >
            <mat-icon>{{ mobileNavOpen() ? 'close' : 'menu' }}</mat-icon>
          </button>

          <a class="brand" routerLink="/dashboard">
            <span class="brand__logo" aria-hidden="true">📋</span>
            <span class="brand__name">{{ i18n.t('app.title') }}</span>
          </a>
        </div>

        <div class="header__search">
          <label class="sr-only" for="global-task-search">Search tasks</label>
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input
            id="global-task-search"
            type="search"
            class="search-input"
            [placeholder]="i18n.t('search.placeholder')"
            [value]="store.filters().searchQuery"
            (input)="onSearchInput($event)"
          />
        </div>

        <div class="header__right">
          <button
            type="button"
            class="icon-btn"
            [matMenuTriggerFor]="notifMenu"
            aria-label="Recent notifications"
          >
            <span aria-hidden="true">🔔</span>
            @if (store.activities().length > 0) {
              <span class="notif-dot" aria-hidden="true"></span>
            }
          </button>

          <mat-menu #notifMenu="matMenu">
            <div class="notif-header">Recent Activity</div>
            @for (item of store.activities().slice(0, 4); track item.id) {
              <div mat-menu-item disabled class="notif-item">
                <strong>{{ item.taskTitle }}</strong>
                <span>{{ item.details }}</span>
              </div>
            } @empty {
              <div mat-menu-item disabled>No recent updates</div>
            }
          </mat-menu>

          <div class="user-avatar" title="John Doe" aria-label="Signed in as John Doe">JD</div>
        </div>
      </header>

      <div class="shell__body">
        @if (mobileNavOpen()) {
          <button
            type="button"
            class="sidebar-backdrop"
            aria-label="Close navigation menu"
            (click)="mobileNavOpen.set(false)"
          ></button>
        }

        <aside class="sidebar" [class.sidebar--open]="mobileNavOpen()" aria-label="Main navigation">
          <nav class="nav">
            <a
              class="nav-item"
              routerLink="/dashboard"
              routerLinkActive="nav-item--active"
              (click)="mobileNavOpen.set(false)"
            >
              <span class="nav-item__icon" aria-hidden="true">📊</span>
              <span>{{ i18n.t('nav.dashboard') }}</span>
            </a>
            <a
              class="nav-item"
              routerLink="/tasks"
              routerLinkActive="nav-item--active"
              (click)="mobileNavOpen.set(false)"
            >
              <span class="nav-item__icon" aria-hidden="true">✅</span>
              <span>{{ i18n.t('nav.tasks') }}</span>
            </a>
            <a
              class="nav-item"
              routerLink="/calendar"
              routerLinkActive="nav-item--active"
              (click)="mobileNavOpen.set(false)"
            >
              <span class="nav-item__icon" aria-hidden="true">📅</span>
              <span>{{ i18n.t('nav.calendar') }}</span>
            </a>
            <a
              class="nav-item"
              routerLink="/analytics"
              routerLinkActive="nav-item--active"
              (click)="mobileNavOpen.set(false)"
            >
              <span class="nav-item__icon" aria-hidden="true">📈</span>
              <span>{{ i18n.t('nav.analytics') }}</span>
            </a>
            <a
              class="nav-item"
              routerLink="/team"
              routerLinkActive="nav-item--active"
              (click)="mobileNavOpen.set(false)"
            >
              <span class="nav-item__icon" aria-hidden="true">👥</span>
              <span>{{ i18n.t('nav.team') }}</span>
            </a>
            <a
              class="nav-item"
              routerLink="/settings"
              routerLinkActive="nav-item--active"
              (click)="mobileNavOpen.set(false)"
            >
              <span class="nav-item__icon" aria-hidden="true">⚙️</span>
              <span>{{ i18n.t('nav.settings') }}</span>
            </a>
          </nav>

          <button type="button" class="sidebar-cta" (click)="openNewTask()">
            {{ i18n.t('action.newTask') }}
          </button>
        </aside>

        <main class="main-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      .shell {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        background: var(--tm-bg-page);
      }

      .header {
        position: sticky;
        top: 0;
        z-index: 30;
        height: 64px;
        background: var(--tm-bg-surface);
        box-shadow: var(--tm-shadow-sm);
        padding: 0 24px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
      }

      .header__left {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .mobile-menu-btn {
        display: none;
        border: none;
        background: transparent;
        color: var(--tm-text-primary);
        cursor: pointer;
        padding: 4px;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 8px;
        text-decoration: none;
      }

      .brand__logo {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        background: var(--tm-primary);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 16px;
      }

      .brand__name {
        font-size: 19px;
        font-weight: 700;
        color: var(--tm-primary);
        white-space: nowrap;
      }

      .header__search {
        flex: 0 1 400px;
        display: flex;
        align-items: center;
        gap: 8px;
        background: var(--tm-bg-surface);
        border: 1px solid var(--tm-border);
        border-radius: var(--tm-radius-sm);
        padding: 0 12px;
        height: 36px;
      }

      .header__search:focus-within {
        border-color: var(--tm-primary);
      }

      .search-icon {
        font-size: 13px;
        color: var(--tm-text-secondary);
      }

      .search-input {
        border: none;
        outline: none;
        background: transparent;
        color: var(--tm-text-primary);
        width: 100%;
        font-size: 13px;
      }

      .header__right {
        display: flex;
        align-items: center;
        gap: 14px;
      }

      .icon-btn {
        position: relative;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: none;
        background: transparent;
        cursor: pointer;
        font-size: 18px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .icon-btn:hover {
        background: rgba(25, 118, 210, 0.08);
      }

      .notif-dot {
        position: absolute;
        top: 8px;
        right: 9px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--tm-red);
      }

      .notif-header {
        padding: 8px 16px;
        font-size: 12px;
        font-weight: 700;
        color: var(--tm-text-secondary);
        text-transform: uppercase;
      }

      .notif-item {
        display: flex;
        flex-direction: column;
        font-size: 12px;
        line-height: 1.3;
      }

      .user-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--tm-primary);
        color: #ffffff;
        font-size: 15px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .shell__body {
        display: flex;
        flex: 1;
        min-height: 0;
      }

      .sidebar {
        width: 240px;
        flex-shrink: 0;
        background: var(--tm-bg-surface);
        box-shadow: var(--tm-shadow-sm);
        padding: 24px;
        display: flex;
        flex-direction: column;
        gap: 40px;
      }

      .nav {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .nav-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 16px;
        border-radius: var(--tm-radius-sm);
        text-decoration: none;
        font-size: 13.5px;
        font-weight: 500;
        color: var(--tm-text-primary);
        transition:
          background-color 150ms ease,
          color 150ms ease;
      }

      .nav-item:hover {
        background: rgba(25, 118, 210, 0.08);
      }

      .nav-item--active {
        background: var(--tm-primary);
        color: #ffffff;
      }

      .nav-item--active:hover {
        background: var(--tm-primary-hover);
      }

      .nav-item__icon {
        font-size: 16px;
        line-height: 1;
      }

      .sidebar-cta {
        background: var(--tm-primary);
        color: #ffffff;
        border: none;
        border-radius: var(--tm-radius-sm);
        padding: 10px 16px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 150ms ease;
      }

      .sidebar-cta:hover {
        background: var(--tm-primary-hover);
      }

      .main-content {
        flex: 1;
        min-width: 0;
        padding: 32px;
        overflow-y: auto;
      }

      .sidebar-backdrop {
        display: none;
      }

      @media (max-width: 900px) {
        .mobile-menu-btn {
          display: inline-flex;
        }

        .header__search {
          flex: 1;
          max-width: 240px;
        }

        .sidebar {
          position: fixed;
          top: 64px;
          left: 0;
          bottom: 0;
          z-index: 40;
          transform: translateX(-100%);
          transition: transform 200ms ease;
        }

        .sidebar--open {
          transform: translateX(0);
        }

        .sidebar-backdrop {
          display: block;
          position: fixed;
          inset: 64px 0 0 0;
          background: rgba(0, 0, 0, 0.4);
          border: none;
          padding: 0;
          z-index: 35;
        }

        .main-content {
          padding: 16px;
        }
      }
    `,
  ],
})
export class ShellComponent {
  readonly store = inject(TaskStoreService);
  readonly i18n = inject(I18nService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly mobileNavOpen = signal(false);

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.store.setSearchQuery(value);
  }

  async openNewTask(): Promise<void> {
    this.mobileNavOpen.set(false);
    const ref = this.dialog.open(TaskFormDialogComponent, {
      data: { users: this.store.users() },
      width: '540px',
    });
    const result = await firstValueFrom(ref.afterClosed());
    if (result) {
      const created = await this.store.createTask(result as CreateTaskDto);
      if (created) {
        this.snackBar.open(`Created "${created.title}"`, 'Dismiss', { duration: 2800 });
      }
    }
  }
}
