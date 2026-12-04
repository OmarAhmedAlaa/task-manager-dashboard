import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Assignee, CreateTaskDto, Task, TaskPriority, TaskStatus } from '../../../core/models';
import {
  dueDateValidator,
  noWhitespaceValidator,
  tagsCountValidator,
} from '../../../core/validators/task.validators';

export interface TaskFormDialogData {
  task?: Task;
  users: Assignee[];
  defaultStatus?: TaskStatus;
}

/**
 * Reactive Forms modal dialog for creating and editing tasks.
 * Includes custom validators and a dynamic FormArray for task tags.
 */
@Component({
  selector: 'app-task-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ isEditMode ? 'Edit Task' : 'Create New Task' }}</h2>

    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <mat-dialog-content class="dialog-form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Title</mat-label>
          <input matInput formControlName="title" placeholder="e.g. Design new homepage layout" />
          @if (
            form.controls.title.hasError('required') || form.controls.title.hasError('whitespace')
          ) {
            <mat-error>Task title is required.</mat-error>
          } @else if (form.controls.title.hasError('minlength')) {
            <mat-error>Title must be at least 3 characters.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea
            matInput
            rows="3"
            formControlName="description"
            placeholder="Describe the task objectives and acceptance criteria..."
          ></textarea>
          @if (
            form.controls.description.hasError('required') ||
            form.controls.description.hasError('whitespace')
          ) {
            <mat-error>Description is required.</mat-error>
          }
        </mat-form-field>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Priority</mat-label>
            <mat-select formControlName="priority">
              <mat-option value="high">High</mat-option>
              <mat-option value="medium">Medium</mat-option>
              <mat-option value="low">Low</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="todo">To Do</mat-option>
              <mat-option value="in_progress">In Progress</mat-option>
              <mat-option value="done">Done</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Due Date</mat-label>
            <input matInput type="date" formControlName="dueDate" />
            @if (form.controls.dueDate.hasError('required')) {
              <mat-error>Due date is required.</mat-error>
            } @else if (form.controls.dueDate.hasError('pastDate')) {
              <mat-error>Due date cannot be in the past for new tasks.</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Assignee</mat-label>
            <mat-select formControlName="assigneeId">
              @for (user of data.users; track user.id) {
                <mat-option [value]="user.id">{{ user.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>

        <div class="tags-section" formArrayName="tags">
          <div class="tags-header">
            <span class="tags-label">Tags ({{ tagsArray.length }}/5)</span>
            <button
              mat-stroked-button
              type="button"
              [disabled]="tagsArray.length >= 5"
              (click)="addTagControl()"
            >
              <mat-icon>add</mat-icon>
              Add Tag
            </button>
          </div>

          <div class="tags-list">
            @for (ctrl of tagsArray.controls; track $index) {
              <div class="tag-row">
                <mat-form-field appearance="outline" class="tag-input">
                  <mat-label>Tag {{ $index + 1 }}</mat-label>
                  <input matInput [formControlName]="$index" placeholder="e.g. Frontend" />
                </mat-form-field>
                <button
                  mat-icon-button
                  type="button"
                  color="warn"
                  aria-label="Remove tag"
                  [disabled]="tagsArray.length <= 1"
                  (click)="removeTagControl($index)"
                >
                  <mat-icon>close</mat-icon>
                </button>
              </div>
            }
          </div>
          @if (tagsArray.hasError('minTags') && tagsArray.touched) {
            <p class="tags-error">At least one non-empty tag is required.</p>
          }
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close()">Cancel</button>
        <button
          mat-flat-button
          color="primary"
          type="submit"
          [disabled]="form.invalid || submitting()"
        >
          {{ isEditMode ? 'Save Changes' : 'Create Task' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [
    `
      .dialog-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-width: min(500px, 82vw);
        padding-top: 8px;
      }

      .full-width {
        width: 100%;
      }

      .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      @media (max-width: 600px) {
        .form-row {
          grid-template-columns: 1fr;
        }
      }

      .tags-section {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .tags-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .tags-label {
        font-size: 13px;
        font-weight: 600;
        color: var(--tm-text-primary);
      }

      .tags-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .tag-row {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .tag-input {
        flex: 1;
      }

      .tags-error {
        margin: 0;
        font-size: 12px;
        color: var(--tm-red);
      }
    `,
  ],
})
export class TaskFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  readonly dialogRef = inject(MatDialogRef<TaskFormDialogComponent>);
  readonly data = inject<TaskFormDialogData>(MAT_DIALOG_DATA);

  readonly isEditMode = Boolean(this.data.task);
  readonly submitting = signal(false);

  private readonly defaultDueDate = new Date(Date.now() + 3 * 86_400_000)
    .toISOString()
    .split('T')[0];

  readonly form = this.fb.nonNullable.group({
    title: [
      this.data.task?.title ?? '',
      [
        Validators.required,
        noWhitespaceValidator(),
        Validators.minLength(3),
        Validators.maxLength(100),
      ],
    ],
    description: [
      this.data.task?.description ?? '',
      [Validators.required, noWhitespaceValidator(), Validators.maxLength(500)],
    ],
    priority: [(this.data.task?.priority ?? 'medium') as TaskPriority, [Validators.required]],
    status: [
      (this.data.task?.status ?? this.data.defaultStatus ?? 'todo') as TaskStatus,
      [Validators.required],
    ],
    dueDate: [
      this.data.task?.dueDate ?? this.defaultDueDate,
      [Validators.required, dueDateValidator(this.isEditMode)],
    ],
    assigneeId: [
      this.data.task?.assignee.id ?? this.data.users[0]?.id ?? 'user-001',
      [Validators.required],
    ],
    tags: this.fb.array<FormControl<string>>(
      (this.data.task?.tags.length ? this.data.task.tags : ['Frontend']).map((tag) =>
        this.fb.nonNullable.control(tag, [Validators.required, noWhitespaceValidator()]),
      ),
      [tagsCountValidator(1, 5)],
    ),
  });

  get tagsArray(): FormArray<FormControl<string>> {
    return this.form.controls.tags;
  }

  addTagControl(): void {
    if (this.tagsArray.length < 5) {
      this.tagsArray.push(
        this.fb.nonNullable.control('', [Validators.required, noWhitespaceValidator()]),
      );
    }
  }

  removeTagControl(index: number): void {
    if (this.tagsArray.length > 1) {
      this.tagsArray.removeAt(index);
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const raw = this.form.getRawValue();
    const dto: CreateTaskDto = {
      title: raw.title.trim(),
      description: raw.description.trim(),
      priority: raw.priority,
      status: raw.status,
      dueDate: raw.dueDate,
      assigneeId: raw.assigneeId,
      tags: raw.tags.map((t) => t.trim()).filter(Boolean),
    };

    this.dialogRef.close(dto);
  }
}
