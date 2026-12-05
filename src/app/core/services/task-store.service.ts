import { ApplicationRef, computed, effect, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ActivityItem,
  Assignee,
  CreateTaskDto,
  Statistic,
  Task,
  TaskFilterState,
  TaskPriority,
  TaskStatus,
  UpdateTaskDto,
} from '../models';
import { TaskApiService } from './task-api.service';

const INITIAL_FILTERS: TaskFilterState = {
  status: 'all',
  priority: 'all',
  assigneeId: 'all',
  searchQuery: '',
};

/**
 * Signal-based state store managing tasks, filtering, Kanban ordering,
 * live KPI statistics, and the recent activity feed.
 */
@Injectable({ providedIn: 'root' })
export class TaskStoreService {
  private readonly api = inject(TaskApiService);
  private readonly appRef = inject(ApplicationRef);

  private readonly _tasks = signal<Task[]>([]);
  private readonly _mutating = signal(false);
  private readonly _mutationError = signal<string | null>(null);
  private readonly _filters = signal<TaskFilterState>(INITIAL_FILTERS);
  private readonly _activities = signal<ActivityItem[]>([]);
  private seededFromResource = false;

  /** Public read-only signals */
  readonly tasks = this._tasks.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly activities = this._activities.asReadonly();
  readonly users = computed<Assignee[]>(() => this.api.usersResource.value());

  readonly isLoading = computed(
    () => this.api.tasksResource.isLoading() || this.api.statisticsResource.isLoading(),
  );

  readonly isMutating = this._mutating.asReadonly();

  readonly error = computed<string | null>(() => {
    const mutErr = this._mutationError();
    if (mutErr) {
      return mutErr;
    }
    const resErr = this.api.tasksResource.error();
    return resErr instanceof Error ? resErr.message : resErr ? String(resErr) : null;
  });

  /** Filtered tasks matching status, priority, assignee, and search query */
  readonly filteredTasks = computed<Task[]>(() => {
    const allTasks = this._tasks();
    const { status, priority, assigneeId, searchQuery } = this._filters();
    const query = searchQuery.trim().toLowerCase();

    return allTasks.filter((task) => {
      if (status !== 'all' && task.status !== status) {
        return false;
      }
      if (priority !== 'all' && task.priority !== priority) {
        return false;
      }
      if (assigneeId !== 'all' && task.assignee.id !== assigneeId) {
        return false;
      }
      if (query) {
        const inTitle = task.title.toLowerCase().includes(query);
        const inDesc = task.description.toLowerCase().includes(query);
        const inTags = task.tags.some((t) => t.toLowerCase().includes(query));
        const inAssignee = task.assignee.name.toLowerCase().includes(query);
        if (!inTitle && !inDesc && !inTags && !inAssignee) {
          return false;
        }
      }
      return true;
    });
  });

  /** Tasks grouped by Kanban column */
  readonly todoTasks = computed(() =>
    this.filteredTasks()
      .filter((t) => t.status === 'todo')
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  );

  readonly inProgressTasks = computed(() =>
    this.filteredTasks()
      .filter((t) => t.status === 'in_progress')
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  );

  readonly doneTasks = computed(() =>
    this.filteredTasks()
      .filter((t) => t.status === 'done')
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  );

  /** Live counts per status across all unfiltered tasks */
  readonly statusCounts = computed(() => {
    const all = this._tasks();
    return {
      all: all.length,
      todo: all.filter((t) => t.status === 'todo').length,
      in_progress: all.filter((t) => t.status === 'in_progress').length,
      done: all.filter((t) => t.status === 'done').length,
      overdue: all.filter((t) => t.isOverdue && t.status !== 'done').length,
    };
  });

  /**
   * Dashboard KPI statistics computed from live tasks when loaded,
   * enriched with trend metadata from the statistics API resource.
   */
  readonly statistics = computed<Statistic[]>(() => {
    const apiStats = this.api.statisticsResource.value().statistics;
    const counts = this.statusCounts();
    if (this._tasks().length === 0 && apiStats.length > 0) {
      return apiStats;
    }

    const findTrend = (id: string, fallbackChange: string, fallbackLabel: string) => {
      const found = apiStats.find((s) => s.id === id);
      return {
        change: found?.change ?? fallbackChange,
        changeLabel: found?.changeLabel ?? fallbackLabel,
      };
    };

    const totalTrend = findTrend('stat-001', '+12', 'this week');
    const doneTrend = findTrend('stat-002', '+8', 'today');
    const progTrend = findTrend('stat-003', '0', 'Same as yesterday');
    const overdueTrend = findTrend('stat-004', '+3', 'today');

    return [
      {
        id: 'stat-001',
        title: 'Total Tasks',
        icon: '📊',
        value: counts.all,
        change: totalTrend.change,
        changeLabel: totalTrend.changeLabel,
        changeType: 'positive',
        color: '#1976D2',
      },
      {
        id: 'stat-002',
        title: 'Completed',
        icon: '✅',
        value: counts.done,
        change: doneTrend.change,
        changeLabel: doneTrend.changeLabel,
        changeType: 'positive',
        color: '#388E3C',
      },
      {
        id: 'stat-003',
        title: 'In Progress',
        icon: '🔄',
        value: counts.in_progress,
        change: progTrend.change,
        changeLabel: progTrend.changeLabel,
        changeType: 'neutral',
        color: '#FF6F00',
      },
      {
        id: 'stat-004',
        title: 'Overdue',
        icon: '⚠️',
        value: counts.overdue,
        change: overdueTrend.change,
        changeLabel: overdueTrend.changeLabel,
        changeType: 'negative',
        color: '#D32F2F',
      },
    ];
  });

  constructor() {
    // Sync httpResource task payload into mutable local signal store once per fetch
    effect(() => {
      const response = this.api.tasksResource.value();
      if (!this.seededFromResource && response.tasks.length > 0) {
        this.seededFromResource = true;
        this._tasks.set(response.tasks);
        if (this._activities().length === 0) {
          this.seedInitialActivities(response.tasks);
        }
      }
    });
  }

  /** Updates status filter */
  setStatusFilter(status: TaskStatus | 'all'): void {
    this._filters.update((f) => ({ ...f, status }));
  }

  /** Updates priority filter */
  setPriorityFilter(priority: TaskPriority | 'all'): void {
    this._filters.update((f) => ({ ...f, priority }));
  }

  /** Updates assignee filter */
  setAssigneeFilter(assigneeId: string | 'all'): void {
    this._filters.update((f) => ({ ...f, assigneeId }));
  }

  /** Updates search query filter */
  setSearchQuery(searchQuery: string): void {
    this._filters.update((f) => ({ ...f, searchQuery }));
  }

  /** Resets all active filters */
  resetFilters(): void {
    this._filters.set(INITIAL_FILTERS);
  }

  /** Reloads tasks and statistics from the API */
  refresh(): void {
    this.seededFromResource = false;
    this._mutationError.set(null);
    this.api.tasksResource.reload();
    this.api.statisticsResource.reload();
  }

  /** Creates a new task and prepends it to the store */
  async createTask(dto: CreateTaskDto): Promise<Task | null> {
    this._mutating.set(true);
    this._mutationError.set(null);
    try {
      const created = await firstValueFrom(this.api.createTask(dto));
      this._tasks.update((list) => [created, ...list]);
      this.recordActivity(
        created,
        'created',
        `Created in ${this.formatStatusLabel(created.status)}`,
      );
      this.scheduleTick();
      return created;
    } catch (err) {
      this._mutationError.set(err instanceof Error ? err.message : 'Failed to create task');
      return null;
    } finally {
      this._mutating.set(false);
    }
  }

  /** Updates an existing task */
  async updateTask(dto: UpdateTaskDto): Promise<Task | null> {
    this._mutating.set(true);
    this._mutationError.set(null);
    try {
      const updated = await firstValueFrom(this.api.updateTask(dto));
      this._tasks.update((list) => list.map((t) => (t.id === updated.id ? updated : t)));
      const action = updated.status === 'done' ? 'completed' : 'updated';
      this.recordActivity(updated, action, `Updated task details`);
      this.scheduleTick();
      return updated;
    } catch (err) {
      this._mutationError.set(err instanceof Error ? err.message : 'Failed to update task');
      return null;
    } finally {
      this._mutating.set(false);
    }
  }

  /** Moves a task to a new status column and/or order index (supports Drag & Drop) */
  async moveTask(task: Task, targetStatus: TaskStatus, targetIndex: number): Promise<void> {
    const previousTasks = this._tasks();
    const isStatusChange = task.status !== targetStatus;
    const now = new Date().toISOString();

    const computeIsOverdue = (dueDate: string, status: TaskStatus): boolean => {
      if (status === 'done') {
        return false;
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const due = new Date(dueDate);
      due.setHours(0, 0, 0, 0);
      return due < today;
    };

    const movedTask: Task = {
      ...task,
      status: targetStatus,
      completedAt: targetStatus === 'done' ? (task.completedAt ?? now) : undefined,
      isOverdue: computeIsOverdue(task.dueDate, targetStatus),
      updatedAt: now,
    };

    const targetColumnTasks = previousTasks
      .filter((t) => t.status === targetStatus && t.id !== task.id)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const clampedIndex = Math.max(0, Math.min(targetIndex, targetColumnTasks.length));
    targetColumnTasks.splice(clampedIndex, 0, movedTask);

    const orderById = new Map<string, number>();
    targetColumnTasks.forEach((t, idx) => orderById.set(t.id, idx));

    if (isStatusChange) {
      previousTasks
        .filter((t) => t.status === task.status && t.id !== task.id)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .forEach((t, idx) => orderById.set(t.id, idx));
    }

    const updatedList = previousTasks.map((t) => {
      if (t.id === task.id) {
        return { ...movedTask, order: orderById.get(t.id) ?? clampedIndex };
      }
      if (orderById.has(t.id)) {
        return { ...t, order: orderById.get(t.id)! };
      }
      return t;
    });

    // Optimistic UI update
    this._tasks.set(updatedList);
    this.scheduleTick();

    try {
      const saved = await firstValueFrom(
        this.api.updateTask({ id: task.id, status: targetStatus, order: clampedIndex }),
      );
      this._tasks.update((list) =>
        list.map((t) =>
          t.id === saved.id ? { ...saved, order: orderById.get(saved.id) ?? clampedIndex } : t,
        ),
      );
      if (isStatusChange) {
        this.recordActivity(
          saved,
          saved.status === 'done' ? 'completed' : 'moved',
          `Moved to ${this.formatStatusLabel(targetStatus)}`,
        );
      }
      this.scheduleTick();
    } catch (err) {
      // Rollback on error
      this._tasks.set(previousTasks);
      this._mutationError.set(err instanceof Error ? err.message : 'Failed to move task');
      this.scheduleTick();
    }
  }

  /** Deletes a task */
  async deleteTask(task: Task): Promise<boolean> {
    this._mutating.set(true);
    this._mutationError.set(null);
    try {
      await firstValueFrom(this.api.deleteTask(task.id));
      this._tasks.update((list) => list.filter((t) => t.id !== task.id));
      this.recordActivity(task, 'deleted', 'Removed task');
      this.scheduleTick();
      return true;
    } catch (err) {
      this._mutationError.set(err instanceof Error ? err.message : 'Failed to delete task');
      return false;
    } finally {
      this._mutating.set(false);
    }
  }

  /** Resets mock data to initial JSON seed */
  async resetAllData(): Promise<void> {
    this._mutating.set(true);
    try {
      await firstValueFrom(this.api.resetMockData());
      this._activities.set([]);
      this.refresh();
    } finally {
      this._mutating.set(false);
    }
  }

  private recordActivity(task: Task, action: ActivityItem['action'], details: string): void {
    const item: ActivityItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      taskId: task.id,
      taskTitle: task.title,
      action,
      actor: task.assignee.name,
      details,
      timestamp: new Date().toISOString(),
    };
    this._activities.update((prev) => [item, ...prev].slice(0, 20));
  }

  private seedInitialActivities(tasks: Task[]): void {
    const sorted = [...tasks]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 6);

    const seeded: ActivityItem[] = sorted.map((t, idx) => ({
      id: `act-seed-${idx}`,
      taskId: t.id,
      taskTitle: t.title,
      action: t.status === 'done' ? 'completed' : 'updated',
      actor: t.assignee.name,
      details: t.status === 'done' ? 'Marked as Done' : `In ${this.formatStatusLabel(t.status)}`,
      timestamp: t.updatedAt,
    }));

    this._activities.set(seeded);
  }

  private scheduleTick(): void {
    queueMicrotask(() => {
      try {
        this.appRef.tick();
      } catch {
        // Ignore if called during an active change detection pass or test teardown
      }
    });
  }

  private formatStatusLabel(status: TaskStatus): string {
    switch (status) {
      case 'todo':
        return 'To Do';
      case 'in_progress':
        return 'In Progress';
      case 'done':
        return 'Done';
    }
  }
}
