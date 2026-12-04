import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';
import { CreateTaskDto, Task, TaskStatus } from '../../core/models';
import { TaskStoreService } from '../../core/services/task-store.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { PriorityBadgeComponent } from '../../shared/components/priority-badge/priority-badge.component';
import { RelativeDueDatePipe } from '../../shared/pipes/relative-due-date.pipe';
import { TaskFormDialogComponent } from '../dashboard/task-form-dialog/task-form-dialog.component';

/**
 * Tabular Tasks view with quick status switching, editing, and deletion.
 */
@Component({
  selector: 'app-tasks-list',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, PriorityBadgeComponent, RelativeDueDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-card tm-fade-in">
      <header class="page-header">
        <div>
          <h1 class="page-title">All Tasks ({{ store.filteredTasks().length }})</h1>
          <p class="page-subtitle">Manage, update status, or edit tasks in a compact list view.</p>
        </div>
        <button mat-flat-button color="primary" type="button" (click)="openCreate()">
          + New Task
        </button>
      </header>

      <div class="table-wrap">
        <table class="tasks-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Schedule</th>
              <th>Assignee</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (task of store.filteredTasks(); track task.id) {
              <tr>
                <td>
                  <div class="task-title">{{ task.title }}</div>
                  <div class="task-desc">{{ task.description }}</div>
                </td>
                <td><app-priority-badge [priority]="task.priority" /></td>
                <td>
                  <select
                    class="status-select"
                    [value]="task.status"
                    aria-label="Change task status"
                    (change)="onStatusChange(task, $event)"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </td>
                <td class="schedule-cell">{{ task | relativeDueDate }}</td>
                <td>{{ task.assignee.name }}</td>
                <td class="actions-col">
                  <button
                    mat-icon-button
                    type="button"
                    aria-label="Edit task"
                    (click)="openEdit(task)"
                  >
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button
                    mat-icon-button
                    type="button"
                    color="warn"
                    aria-label="Delete task"
                    (click)="remove(task)"
                  >
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="empty-cell">No tasks match the current filters.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [
    `
      .page-card {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-sm);
        padding: 24px;
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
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

      .table-wrap {
        overflow-x: auto;
      }

      .tasks-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      }

      .tasks-table th,
      .tasks-table td {
        text-align: left;
        padding: 12px 10px;
        border-bottom: 1px solid var(--tm-border);
      }

      .tasks-table th {
        color: var(--tm-text-secondary);
        font-weight: 600;
        font-size: 12px;
        text-transform: uppercase;
      }

      .task-title {
        font-weight: 600;
      }

      .task-desc {
        font-size: 12px;
        color: var(--tm-text-secondary);
        max-width: 340px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .status-select {
        border: 1px solid var(--tm-border);
        border-radius: var(--tm-radius-sm);
        padding: 4px 8px;
        background: var(--tm-bg-surface);
        color: var(--tm-text-primary);
        font-size: 12px;
      }

      .schedule-cell {
        white-space: nowrap;
        color: var(--tm-text-secondary);
      }

      .actions-col {
        text-align: right;
        white-space: nowrap;
      }

      .empty-cell {
        text-align: center;
        padding: 32px;
        color: var(--tm-text-secondary);
      }
    `,
  ],
})
export class TasksListComponent {
  readonly store = inject(TaskStoreService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  readonly busy = signal(false);

  onStatusChange(task: Task, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    void this.store.moveTask(task, status, 0);
  }

  async openCreate(): Promise<void> {
    const ref = this.dialog.open(TaskFormDialogComponent, {
      data: { users: this.store.users() },
      width: '540px',
    });
    const result = await firstValueFrom(ref.afterClosed());
    if (result) {
      await this.store.createTask(result as CreateTaskDto);
      this.snackBar.open('Task created', 'Dismiss', { duration: 2500 });
    }
  }

  async openEdit(task: Task): Promise<void> {
    const ref = this.dialog.open(TaskFormDialogComponent, {
      data: { task, users: this.store.users() },
      width: '540px',
    });
    const result = await firstValueFrom(ref.afterClosed());
    if (result) {
      await this.store.updateTask({ id: task.id, ...(result as CreateTaskDto) });
      this.snackBar.open('Task updated', 'Dismiss', { duration: 2500 });
    }
  }

  async remove(task: Task): Promise<void> {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Task',
        message: `Delete "${task.title}"?`,
        confirmText: 'Delete',
        destructive: true,
      },
      width: '380px',
    });
    if (await firstValueFrom(ref.afterClosed())) {
      await this.store.deleteTask(task);
      this.snackBar.open('Task deleted', 'Dismiss', { duration: 2500 });
    }
  }
}
