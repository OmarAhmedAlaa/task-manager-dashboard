import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TaskStoreService } from '../../core/services/task-store.service';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge/priority-badge.component';

/**
 * Calendar schedule view grouping tasks chronologically by due date.
 */
@Component({
  selector: 'app-calendar-view',
  standalone: true,
  imports: [DatePipe, PriorityBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="calendar-page tm-fade-in">
      <header class="page-header">
        <h1 class="page-title">Task Schedule</h1>
        <p class="page-subtitle">Chronological timeline of upcoming and overdue deadlines.</p>
      </header>

      <div class="timeline-grid">
        @for (group of groupedByDate(); track group.date) {
          <article class="date-group">
            <h2 class="date-group__heading">{{ group.date | date: 'fullDate' }}</h2>
            <div class="date-group__items">
              @for (task of group.tasks; track task.id) {
                <div
                  class="schedule-item"
                  [class.schedule-item--overdue]="task.isOverdue && task.status !== 'done'"
                >
                  <div class="schedule-item__left">
                    <app-priority-badge [priority]="task.priority" />
                    <span class="schedule-item__title">{{ task.title }}</span>
                  </div>
                  <div class="schedule-item__right">
                    <span class="schedule-item__status">{{ task.status }}</span>
                    <span class="schedule-item__assignee">{{ task.assignee.name }}</span>
                  </div>
                </div>
              }
            </div>
          </article>
        } @empty {
          <p class="empty-state">No scheduled tasks found.</p>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .calendar-page {
        display: flex;
        flex-direction: column;
        gap: 20px;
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

      .timeline-grid {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .date-group {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-sm);
        padding: 16px 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .date-group__heading {
        margin: 0;
        font-size: 14px;
        font-weight: 700;
        color: var(--tm-primary);
      }

      .date-group__items {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .schedule-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        padding: 10px 12px;
        border: 1px solid var(--tm-border);
        border-radius: var(--tm-radius-sm);
      }

      .schedule-item--overdue {
        background: var(--tm-bg-overdue);
        border-color: var(--tm-red);
      }

      .schedule-item__left,
      .schedule-item__right {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .schedule-item__title {
        font-size: 13.5px;
        font-weight: 600;
      }

      .schedule-item__status,
      .schedule-item__assignee {
        font-size: 12px;
        color: var(--tm-text-secondary);
      }

      .empty-state {
        color: var(--tm-text-secondary);
      }
    `,
  ],
})
export class CalendarViewComponent {
  private readonly store = inject(TaskStoreService);

  readonly groupedByDate = computed(() => {
    const map = new Map<string, ReturnType<typeof this.store.filteredTasks>>();
    for (const task of this.store.filteredTasks()) {
      const existing = map.get(task.dueDate) ?? [];
      existing.push(task);
      map.set(task.dueDate, existing);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, tasks]) => ({ date, tasks }));
  });
}
