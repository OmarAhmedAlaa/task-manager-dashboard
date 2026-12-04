import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TaskPriority } from '../../../core/models';

/**
 * Presentational badge displaying task priority level.
 */
@Component({
  selector: 'app-priority-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="priority-badge" [class]="'priority-badge--' + priority()">
      {{ priority() }}
    </span>
  `,
  styles: [
    `
      .priority-badge {
        display: inline-flex;
        align-items: center;
        padding: 4px 8px;
        border-radius: var(--tm-radius-sm);
        font-size: 11px;
        font-weight: 700;
        line-height: 1.2;
        letter-spacing: 0.4px;
        text-transform: uppercase;
      }
      .priority-badge--high {
        background-color: var(--tm-red-bg);
        color: var(--tm-red);
      }
      .priority-badge--medium {
        background-color: var(--tm-orange-bg);
        color: var(--tm-orange);
      }
      .priority-badge--low {
        background-color: var(--tm-green-bg);
        color: var(--tm-green);
      }
    `,
  ],
})
export class PriorityBadgeComponent {
  readonly priority = input.required<TaskPriority>();
}
