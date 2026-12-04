import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Task, TaskStatus } from '../../../core/models';
import { RelativeDueDatePipe } from '../../pipes/relative-due-date.pipe';
import { PriorityBadgeComponent } from '../priority-badge/priority-badge.component';

/**
 * Presentational task card component rendered inside Kanban columns.
 */
@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    PriorityBadgeComponent,
    RelativeDueDatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="task-card"
      [class.task-card--overdue]="isOverdueCard()"
      [attr.aria-label]="task().title"
    >
      <div class="task-card__top">
        <app-priority-badge [priority]="task().priority" />

        <button
          mat-icon-button
          type="button"
          class="task-card__menu-btn"
          [matMenuTriggerFor]="cardMenu"
          aria-label="Task actions"
          (click)="$event.stopPropagation()"
        >
          <span aria-hidden="true">⋮</span>
        </button>

        <mat-menu #cardMenu="matMenu">
          <button mat-menu-item type="button" (click)="edit.emit(task())">
            <mat-icon>edit</mat-icon>
            <span>Edit task</span>
          </button>
          @if (task().status !== 'todo') {
            <button
              mat-menu-item
              type="button"
              (click)="statusChange.emit({ task: task(), status: 'todo' })"
            >
              <mat-icon>radio_button_unchecked</mat-icon>
              <span>Move to To Do</span>
            </button>
          }
          @if (task().status !== 'in_progress') {
            <button
              mat-menu-item
              type="button"
              (click)="statusChange.emit({ task: task(), status: 'in_progress' })"
            >
              <mat-icon>autorenew</mat-icon>
              <span>Move to In Progress</span>
            </button>
          }
          @if (task().status !== 'done') {
            <button
              mat-menu-item
              type="button"
              (click)="statusChange.emit({ task: task(), status: 'done' })"
            >
              <mat-icon>check_circle</mat-icon>
              <span>Move to Done</span>
            </button>
          }
          <button
            mat-menu-item
            type="button"
            class="task-card__delete-item"
            (click)="delete.emit(task())"
          >
            <mat-icon color="warn">delete</mat-icon>
            <span>Delete task</span>
          </button>
        </mat-menu>
      </div>

      <h3 class="task-card__title">
        <button type="button" class="task-card__title-btn" (click)="edit.emit(task())">
          {{ task().title }}
        </button>
      </h3>
      <p class="task-card__description">{{ task().description }}</p>

      <div class="task-card__meta">
        <span class="task-card__due" [class.task-card__due--overdue]="isOverdueCard()">
          {{ task() | relativeDueDate }}
        </span>
        <span class="task-card__tags">{{ task().tags.join(', ') }}</span>
      </div>

      <footer class="task-card__footer">
        <span class="task-card__avatar" aria-hidden="true">{{ task().assignee.avatar }}</span>
        <span class="task-card__handle">&#64;{{ firstName() }}</span>
      </footer>
    </article>
  `,
  styles: [
    `
      .task-card {
        background: var(--tm-bg-surface);
        border: 1px solid var(--tm-border);
        border-radius: var(--tm-radius-md);
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        cursor: grab;
        transition:
          box-shadow 160ms ease,
          transform 160ms ease,
          border-color 160ms ease;
      }

      .task-card:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.09);
        transform: translateY(-1px);
      }

      .task-card:active {
        cursor: grabbing;
      }

      .task-card--overdue {
        background: var(--tm-bg-overdue);
        border-color: var(--tm-red);
        border-left-width: 4px;
      }

      .task-card__top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .task-card__menu-btn {
        width: 28px;
        height: 28px;
        line-height: 28px;
        color: var(--tm-text-secondary);
        font-size: 18px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .task-card__title {
        margin: 0;
      }

      .task-card__title-btn {
        background: transparent;
        border: none;
        padding: 0;
        text-align: left;
        font-family: inherit;
        font-size: 14px;
        font-weight: 700;
        line-height: 1.4;
        color: var(--tm-text-primary);
        cursor: pointer;
      }

      .task-card__title-btn:hover {
        color: var(--tm-primary);
      }

      .task-card__description {
        margin: 0;
        font-size: 12px;
        line-height: 1.6;
        color: var(--tm-text-secondary);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .task-card__meta {
        display: flex;
        flex-direction: column;
        gap: 3px;
        font-size: 12px;
        line-height: 1.6;
        color: var(--tm-text-secondary);
      }

      .task-card__due--overdue {
        color: var(--tm-red);
        font-weight: 500;
      }

      .task-card__footer {
        border-top: 1px solid var(--tm-border);
        padding-top: 12px;
        margin-top: 4px;
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .task-card__avatar {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: var(--tm-primary);
        color: #ffffff;
        font-size: 10px;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .task-card__handle {
        font-size: 12px;
        color: var(--tm-text-primary);
      }
    `,
  ],
})
export class TaskCardComponent {
  readonly task = input.required<Task>();

  readonly edit = output<Task>();
  readonly delete = output<Task>();
  readonly statusChange = output<{ task: Task; status: TaskStatus }>();

  readonly isOverdueCard = computed(() =>
    Boolean(this.task().isOverdue && this.task().status !== 'done'),
  );
  readonly firstName = computed(
    () => this.task().assignee.name.split(' ')[0] ?? this.task().assignee.name,
  );
}
