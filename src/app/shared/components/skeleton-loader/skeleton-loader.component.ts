import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Shimmer skeleton screen displayed while dashboard data is loading.
 */
@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="skeleton-dashboard" role="status" aria-label="Loading dashboard">
      <div class="skeleton-stats">
        @for (item of [1, 2, 3, 4]; track item) {
          <div class="skeleton-box skeleton-stat"></div>
        }
      </div>
      @if (showBoard()) {
        <div class="skeleton-box skeleton-bar"></div>
        <div class="skeleton-columns">
          @for (col of [1, 2, 3]; track col) {
            <div class="skeleton-column">
              <div class="skeleton-box skeleton-col-header"></div>
              <div class="skeleton-box skeleton-card"></div>
              <div class="skeleton-box skeleton-card"></div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .skeleton-dashboard {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      .skeleton-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 24px;
      }

      .skeleton-columns {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;
      }

      @media (max-width: 1024px) {
        .skeleton-columns {
          grid-template-columns: 1fr;
        }
      }

      .skeleton-column {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .skeleton-box {
        border-radius: var(--tm-radius-md);
        background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
        background-size: 200% 100%;
        animation: shimmer 1.4s infinite linear;
      }

      .skeleton-stat {
        height: 164px;
      }

      .skeleton-bar {
        height: 58px;
      }

      .skeleton-col-header {
        height: 32px;
      }

      .skeleton-card {
        height: 180px;
      }

      @keyframes shimmer {
        0% {
          background-position: 200% 0;
        }
        100% {
          background-position: -200% 0;
        }
      }
    `,
  ],
})
export class SkeletonLoaderComponent {
  readonly showBoard = input(true);
}
