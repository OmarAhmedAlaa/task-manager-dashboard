import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Statistic } from '../../../core/models';

/**
 * Presentational KPI statistics card matching the Figma dashboard layout.
 */
@Component({
  selector: 'app-stat-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="stat-card tm-fade-in" [attr.aria-label]="stat().title + ': ' + stat().value">
      <header class="stat-card__header">
        <span class="stat-card__icon" aria-hidden="true">{{ stat().icon }}</span>
        <span class="stat-card__title">{{ stat().title }}</span>
      </header>
      <div class="stat-card__value">{{ stat().value }}</div>
      <div class="stat-card__delta" [class]="'stat-card__delta--' + stat().changeType">
        @if (stat().change !== '0') {
          <span>{{ stat().change }} {{ stat().changeLabel }}</span>
        } @else {
          <span>{{ stat().changeLabel }}</span>
        }
      </div>
    </article>
  `,
  styles: [
    `
      .stat-card {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-md);
        padding: 24px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 164px;
        transition:
          transform 180ms ease,
          box-shadow 180ms ease;
      }

      .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
      }

      .stat-card__header {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--tm-text-secondary);
        font-size: 13px;
        font-weight: 500;
      }

      .stat-card__icon {
        font-size: 18px;
        line-height: 1;
      }

      .stat-card__value {
        font-size: 32px;
        font-weight: 700;
        line-height: 1.3;
        color: var(--tm-text-primary);
      }

      .stat-card__delta {
        font-size: 12px;
        font-weight: 400;
      }

      .stat-card__delta--positive {
        color: var(--tm-green);
      }

      .stat-card__delta--negative {
        color: var(--tm-red);
      }

      .stat-card__delta--neutral {
        color: var(--tm-text-secondary);
      }
    `,
  ],
})
export class StatCardComponent {
  readonly stat = input.required<Statistic>();
}
