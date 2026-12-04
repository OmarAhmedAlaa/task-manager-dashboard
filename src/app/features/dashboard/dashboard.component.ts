import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ChartConfiguration } from 'chart.js';
import { firstValueFrom } from 'rxjs';
import { CreateTaskDto, Task, TaskPriority, TaskStatus } from '../../core/models';
import { I18nService } from '../../core/services/i18n.service';
import { TaskStoreService } from '../../core/services/task-store.service';
import { ChartWidgetComponent } from '../../shared/components/chart-widget/chart-widget.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { TaskCardComponent } from '../../shared/components/task-card/task-card.component';
import { TaskFormDialogComponent } from './task-form-dialog/task-form-dialog.component';

/**
 * Smart Dashboard container component orchestrating KPI cards,
 * filter toolbar, drag-and-drop Kanban board, analytics charts, and activity feed.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    DragDropModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    StatCardComponent,
    TaskCardComponent,
    SkeletonLoaderComponent,
    ChartWidgetComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="dashboard" aria-label="Task Management Dashboard">
      @if (store.error(); as errorMsg) {
        <div class="error-banner" role="alert">
          <span>⚠️ {{ errorMsg }}</span>
          <button mat-stroked-button type="button" (click)="store.refresh()">Retry</button>
        </div>
      }

      @if (store.isLoading() && store.tasks().length === 0) {
        <app-skeleton-loader />
      } @else {
        <!-- Statistics KPI Row -->
        <div class="stats-grid" role="region" aria-label="Task Statistics">
          @for (stat of store.statistics(); track stat.id) {
            <app-stat-card [stat]="stat" />
          }
        </div>

        <!-- Filter & Action Bar -->
        <div class="filter-bar" role="region" aria-label="Task Filters">
          <div class="filter-pills" role="group" aria-label="Filter by status">
            <button
              type="button"
              class="pill-btn"
              [class.pill-btn--active]="store.filters().status === 'all'"
              (click)="store.setStatusFilter('all')"
            >
              {{ i18n.t('filter.all') }}
            </button>
            <button
              type="button"
              class="pill-btn"
              [class.pill-btn--active]="store.filters().status === 'todo'"
              (click)="store.setStatusFilter('todo')"
            >
              {{ i18n.t('filter.todo') }}
            </button>
            <button
              type="button"
              class="pill-btn"
              [class.pill-btn--active]="store.filters().status === 'in_progress'"
              (click)="store.setStatusFilter('in_progress')"
            >
              {{ i18n.t('filter.inProgress') }}
            </button>
            <button
              type="button"
              class="pill-btn"
              [class.pill-btn--active]="store.filters().status === 'done'"
              (click)="store.setStatusFilter('done')"
            >
              {{ i18n.t('filter.done') }}
            </button>
          </div>

          <div class="filter-actions">
            <!-- Priority Dropdown -->
            <button
              type="button"
              class="dropdown-btn"
              [matMenuTriggerFor]="priorityMenu"
              aria-label="Filter by priority"
            >
              <span>{{ priorityLabel() }} ▾</span>
            </button>
            <mat-menu #priorityMenu="matMenu">
              <button mat-menu-item type="button" (click)="store.setPriorityFilter('all')">
                All Priorities
              </button>
              <button mat-menu-item type="button" (click)="store.setPriorityFilter('high')">
                High
              </button>
              <button mat-menu-item type="button" (click)="store.setPriorityFilter('medium')">
                Medium
              </button>
              <button mat-menu-item type="button" (click)="store.setPriorityFilter('low')">
                Low
              </button>
            </mat-menu>

            <!-- Assignee Dropdown -->
            <button
              type="button"
              class="dropdown-btn"
              [matMenuTriggerFor]="assigneeMenu"
              aria-label="Filter by assignee"
            >
              <span>{{ assigneeLabel() }} ▾</span>
            </button>
            <mat-menu #assigneeMenu="matMenu">
              <button mat-menu-item type="button" (click)="store.setAssigneeFilter('all')">
                All Assignees
              </button>
              @for (user of store.users(); track user.id) {
                <button mat-menu-item type="button" (click)="store.setAssigneeFilter(user.id)">
                  {{ user.name }}
                </button>
              }
            </mat-menu>

            <button type="button" class="primary-btn" (click)="openCreateDialog()">
              {{ i18n.t('action.newTask') }}
            </button>
          </div>
        </div>

        <!-- 3-Column Kanban Board -->
        <div class="kanban-board" cdkDropListGroup>
          <!-- TO DO Column -->
          <section class="kanban-column" aria-label="To Do tasks">
            <header class="kanban-column__header">
              <h2 class="kanban-column__title">{{ i18n.t('column.todo') }}</h2>
              <span class="kanban-column__count">{{ store.todoTasks().length }}</span>
            </header>
            <div
              class="kanban-list"
              cdkDropList
              id="todo"
              [cdkDropListData]="store.todoTasks()"
              (cdkDropListDropped)="onDrop($event, 'todo')"
            >
              @for (task of store.todoTasks(); track task.id) {
                <div class="task-card-wrapper" cdkDrag [cdkDragData]="task">
                  <app-task-card
                    [task]="task"
                    (edit)="openEditDialog($event)"
                    (delete)="confirmDelete($event)"
                    (statusChange)="onQuickStatusChange($event)"
                  />
                </div>
              } @empty {
                <p class="empty-column">No tasks in To Do.</p>
              }
            </div>
          </section>

          <!-- IN PROGRESS Column -->
          <section class="kanban-column" aria-label="In Progress tasks">
            <header class="kanban-column__header">
              <h2 class="kanban-column__title">{{ i18n.t('column.inProgress') }}</h2>
              <span class="kanban-column__count">{{ store.inProgressTasks().length }}</span>
            </header>
            <div
              class="kanban-list"
              cdkDropList
              id="in_progress"
              [cdkDropListData]="store.inProgressTasks()"
              (cdkDropListDropped)="onDrop($event, 'in_progress')"
            >
              @for (task of store.inProgressTasks(); track task.id) {
                <div class="task-card-wrapper" cdkDrag [cdkDragData]="task">
                  <app-task-card
                    [task]="task"
                    (edit)="openEditDialog($event)"
                    (delete)="confirmDelete($event)"
                    (statusChange)="onQuickStatusChange($event)"
                  />
                </div>
              } @empty {
                <p class="empty-column">No tasks in progress.</p>
              }
            </div>
          </section>

          <!-- DONE Column -->
          <section class="kanban-column" aria-label="Done tasks">
            <header class="kanban-column__header">
              <h2 class="kanban-column__title">{{ i18n.t('column.done') }}</h2>
              <span class="kanban-column__count">{{ store.doneTasks().length }}</span>
            </header>
            <div
              class="kanban-list"
              cdkDropList
              id="done"
              [cdkDropListData]="store.doneTasks()"
              (cdkDropListDropped)="onDrop($event, 'done')"
            >
              @for (task of store.doneTasks(); track task.id) {
                <div class="task-card-wrapper" cdkDrag [cdkDragData]="task">
                  <app-task-card
                    [task]="task"
                    (edit)="openEditDialog($event)"
                    (delete)="confirmDelete($event)"
                    (statusChange)="onQuickStatusChange($event)"
                  />
                </div>
              } @empty {
                <p class="empty-column">No completed tasks.</p>
              }
            </div>
          </section>
        </div>

        <!-- Analytics & Recent Activity Section -->
        <div class="insights-grid">
          <section class="insight-card" aria-label="Task Distribution Chart">
            <h3 class="insight-card__title">Task Distribution by Status</h3>
            <app-chart-widget
              type="doughnut"
              [data]="statusChartData()"
              ariaLabel="Task distribution by status"
            />
          </section>

          <section class="insight-card" aria-label="Tasks by Priority Chart">
            <h3 class="insight-card__title">Tasks by Priority</h3>
            <app-chart-widget
              type="bar"
              [data]="priorityChartData()"
              [options]="barChartOptions"
              ariaLabel="Tasks by priority"
            />
          </section>

          <section class="insight-card" aria-label="Recent Activity Feed">
            <h3 class="insight-card__title">Recent Activity</h3>
            <ul class="activity-list">
              @for (item of store.activities().slice(0, 6); track item.id) {
                <li class="activity-item">
                  <div class="activity-dot" [class]="'activity-dot--' + item.action"></div>
                  <div class="activity-body">
                    <div class="activity-title">{{ item.taskTitle }}</div>
                    <div class="activity-meta">
                      {{ item.actor }} · {{ item.details }} ·
                      {{ item.timestamp | date: 'shortTime' }}
                    </div>
                  </div>
                </li>
              } @empty {
                <li class="empty-column">No recent activity yet.</li>
              }
            </ul>
          </section>
        </div>
      }
    </section>
  `,
  styles: [
    `
      .dashboard {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      .error-banner {
        background: var(--tm-red-bg);
        color: var(--tm-red);
        border: 1px solid var(--tm-red);
        border-radius: var(--tm-radius-md);
        padding: 12px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 24px;
      }

      @media (max-width: 1200px) {
        .stats-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 600px) {
        .stats-grid {
          grid-template-columns: 1fr;
        }
      }

      .filter-bar {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-sm);
        padding: 12px 16px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .filter-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .pill-btn {
        border: none;
        background: transparent;
        color: var(--tm-text-primary);
        padding: 8px 16px;
        border-radius: var(--tm-radius-sm);
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition:
          background-color 150ms ease,
          color 150ms ease;
      }

      .pill-btn:hover {
        background: rgba(25, 118, 210, 0.08);
      }

      .pill-btn--active {
        background: var(--tm-primary);
        color: #ffffff;
      }

      .pill-btn--active:hover {
        background: var(--tm-primary-hover);
      }

      .filter-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .dropdown-btn {
        background: var(--tm-bg-surface);
        border: 1px solid var(--tm-border);
        border-radius: var(--tm-radius-sm);
        padding: 8px 14px;
        font-size: 13px;
        color: var(--tm-text-primary);
        cursor: pointer;
      }

      .dropdown-btn:hover {
        border-color: var(--tm-primary);
      }

      .primary-btn {
        background: var(--tm-primary);
        color: #ffffff;
        border: none;
        border-radius: var(--tm-radius-sm);
        padding: 9px 18px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 150ms ease;
      }

      .primary-btn:hover {
        background: var(--tm-primary-hover);
      }

      .kanban-board {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;
        align-items: start;
      }

      @media (max-width: 1100px) {
        .kanban-board {
          grid-template-columns: 1fr;
        }
      }

      .kanban-column {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-sm);
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .kanban-column__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
        border-bottom: 2px solid var(--tm-border);
      }

      .kanban-column__title {
        margin: 0;
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        color: var(--tm-text-primary);
      }

      .kanban-column__count {
        background: var(--tm-border);
        color: var(--tm-text-primary);
        font-size: 11px;
        font-weight: 700;
        padding: 2px 9px;
        border-radius: var(--tm-radius-pill);
      }

      .kanban-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-height: 360px;
      }

      .empty-column {
        margin: 24px 0;
        text-align: center;
        font-size: 13px;
        color: var(--tm-text-secondary);
      }

      .insights-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;
      }

      @media (max-width: 1100px) {
        .insights-grid {
          grid-template-columns: 1fr;
        }
      }

      .insight-card {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-sm);
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .insight-card__title {
        margin: 0;
        font-size: 15px;
        font-weight: 700;
        color: var(--tm-text-primary);
      }

      .activity-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .activity-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }

      .activity-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        margin-top: 5px;
        flex-shrink: 0;
        background: var(--tm-primary);
      }

      .activity-dot--completed {
        background: var(--tm-green);
      }

      .activity-dot--deleted {
        background: var(--tm-red);
      }

      .activity-dot--moved {
        background: var(--tm-orange);
      }

      .activity-body {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .activity-title {
        font-size: 13px;
        font-weight: 600;
        color: var(--tm-text-primary);
      }

      .activity-meta {
        font-size: 12px;
        color: var(--tm-text-secondary);
      }
    `,
  ],
})
export class DashboardComponent {
  readonly store = inject(TaskStoreService);
  readonly i18n = inject(I18nService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly priorityLabel = computed(() => {
    const p = this.store.filters().priority;
    if (p === 'all') {
      return this.i18n.t('filter.priority');
    }
    return p.charAt(0).toUpperCase() + p.slice(1);
  });

  readonly assigneeLabel = computed(() => {
    const id = this.store.filters().assigneeId;
    if (id === 'all') {
      return this.i18n.t('filter.assignee');
    }
    return (
      this.store
        .users()
        .find((u) => u.id === id)
        ?.name.split(' ')[0] ?? 'Assignee'
    );
  });

  readonly statusChartData = computed<ChartConfiguration['data']>(() => {
    const counts = this.store.statusCounts();
    return {
      labels: ['To Do', 'In Progress', 'Done'],
      datasets: [
        {
          data: [counts.todo, counts.in_progress, counts.done],
          backgroundColor: ['#1976D2', '#F57C00', '#388E3C'],
          borderWidth: 0,
        },
      ],
    };
  });

  readonly priorityChartData = computed<ChartConfiguration['data']>(() => {
    const tasks = this.store.tasks();
    const countByPriority = (p: TaskPriority) => tasks.filter((t) => t.priority === p).length;
    return {
      labels: ['High', 'Medium', 'Low'],
      datasets: [
        {
          label: 'Tasks',
          data: [countByPriority('high'), countByPriority('medium'), countByPriority('low')],
          backgroundColor: ['#D32F2F', '#F57C00', '#388E3C'],
          borderRadius: 6,
        },
      ],
    };
  });

  readonly barChartOptions: ChartConfiguration['options'] = {
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };

  async openCreateDialog(): Promise<void> {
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

  async openEditDialog(task: Task): Promise<void> {
    const ref = this.dialog.open(TaskFormDialogComponent, {
      data: { task, users: this.store.users() },
      width: '540px',
    });
    const result = await firstValueFrom(ref.afterClosed());
    if (result) {
      const updated = await this.store.updateTask({ id: task.id, ...(result as CreateTaskDto) });
      if (updated) {
        this.snackBar.open(`Updated "${updated.title}"`, 'Dismiss', { duration: 2800 });
      }
    }
  }

  async confirmDelete(task: Task): Promise<void> {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Task',
        message: `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
        confirmText: 'Delete',
        destructive: true,
      },
      width: '400px',
    });
    const confirmed = await firstValueFrom(ref.afterClosed());
    if (confirmed) {
      const ok = await this.store.deleteTask(task);
      if (ok) {
        this.snackBar.open(`Deleted "${task.title}"`, 'Dismiss', { duration: 2800 });
      }
    }
  }

  onQuickStatusChange(event: { task: Task; status: TaskStatus }): void {
    void this.store.moveTask(event.task, event.status, 0);
  }

  onDrop(event: CdkDragDrop<Task[]>, targetStatus: TaskStatus): void {
    const movedTask = event.item.data as Task;
    if (!movedTask) {
      return;
    }
    if (event.previousContainer === event.container && event.previousIndex === event.currentIndex) {
      return;
    }
    void this.store.moveTask(movedTask, targetStatus, event.currentIndex);
  }
}
