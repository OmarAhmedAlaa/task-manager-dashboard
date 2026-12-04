import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ChartConfiguration } from 'chart.js';
import { TaskPriority } from '../../core/models';
import { TaskStoreService } from '../../core/services/task-store.service';
import { ChartWidgetComponent } from '../../shared/components/chart-widget/chart-widget.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';

/**
 * Dedicated Analytics view displaying Chart.js visualizations and activity history.
 */
@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [DatePipe, ChartWidgetComponent, StatCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="analytics-page tm-fade-in">
      <header>
        <h1 class="page-title">Task Analytics</h1>
        <p class="page-subtitle">
          Real-time distribution across status, priority, and team velocity.
        </p>
      </header>

      <div class="stats-grid">
        @for (stat of store.statistics(); track stat.id) {
          <app-stat-card [stat]="stat" />
        }
      </div>

      <div class="charts-grid">
        <article class="chart-card">
          <h2 class="chart-card__title">Status Breakdown</h2>
          <app-chart-widget
            type="doughnut"
            [data]="statusData()"
            ariaLabel="Status breakdown chart"
          />
        </article>

        <article class="chart-card">
          <h2 class="chart-card__title">Priority Distribution</h2>
          <app-chart-widget
            type="bar"
            [data]="priorityData()"
            [options]="barOptions"
            ariaLabel="Priority distribution chart"
          />
        </article>
      </div>

      <article class="chart-card">
        <h2 class="chart-card__title">Recent Activity Log</h2>
        <ul class="activity-log">
          @for (act of store.activities(); track act.id) {
            <li>
              <strong>{{ act.taskTitle }}</strong> — {{ act.details }} by {{ act.actor }}
              <span class="act-time">({{ act.timestamp | date: 'medium' }})</span>
            </li>
          } @empty {
            <li class="empty-log">No activity recorded yet.</li>
          }
        </ul>
      </article>
    </section>
  `,
  styles: [
    `
      .analytics-page {
        display: flex;
        flex-direction: column;
        gap: 24px;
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

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 24px;
      }

      .charts-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px;
      }

      @media (max-width: 900px) {
        .charts-grid {
          grid-template-columns: 1fr;
        }
      }

      .chart-card {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-sm);
        padding: 20px;
      }

      .chart-card__title {
        margin: 0 0 12px;
        font-size: 15px;
        font-weight: 700;
      }

      .activity-log {
        margin: 0;
        padding-left: 18px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 13px;
      }

      .act-time,
      .empty-log {
        color: var(--tm-text-secondary);
      }
    `,
  ],
})
export class AnalyticsComponent {
  readonly store = inject(TaskStoreService);

  readonly statusData = computed<ChartConfiguration['data']>(() => {
    const c = this.store.statusCounts();
    return {
      labels: ['To Do', 'In Progress', 'Done'],
      datasets: [
        {
          data: [c.todo, c.in_progress, c.done],
          backgroundColor: ['#1976D2', '#F57C00', '#388E3C'],
        },
      ],
    };
  });

  readonly priorityData = computed<ChartConfiguration['data']>(() => {
    const tasks = this.store.tasks();
    const count = (p: TaskPriority) => tasks.filter((t) => t.priority === p).length;
    return {
      labels: ['High', 'Medium', 'Low'],
      datasets: [
        {
          label: 'Tasks',
          data: [count('high'), count('medium'), count('low')],
          backgroundColor: ['#D32F2F', '#F57C00', '#388E3C'],
          borderRadius: 6,
        },
      ],
    };
  });

  readonly barOptions: ChartConfiguration['options'] = {
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };
}
