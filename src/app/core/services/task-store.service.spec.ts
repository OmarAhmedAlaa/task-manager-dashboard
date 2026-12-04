import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Assignee, StatisticsResponse, Task, TasksResponse } from '../models';
import { TaskApiService } from './task-api.service';
import { TaskStoreService } from './task-store.service';

const MOCK_USERS: Assignee[] = [
  { id: 'user-001', name: 'John Doe', avatar: 'JD', email: 'john@company.com' },
  { id: 'user-002', name: 'Sarah Smith', avatar: 'SS', email: 'sarah@company.com' },
];

const MOCK_TASKS: Task[] = [
  {
    id: 't-1',
    title: 'Prepare budget',
    description: 'Q4 budget report',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-01',
    isOverdue: true,
    assignee: MOCK_USERS[1],
    tags: ['Finance'],
    createdAt: '2026-11-20T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
    order: 0,
  },
  {
    id: 't-2',
    title: 'Implement auth',
    description: 'JWT auth flow',
    status: 'in_progress',
    priority: 'medium',
    dueDate: '2026-12-10',
    isOverdue: false,
    assignee: MOCK_USERS[0],
    tags: ['Backend'],
    createdAt: '2026-11-22T10:00:00Z',
    updatedAt: '2026-12-02T10:00:00Z',
    order: 1,
  },
  {
    id: 't-3',
    title: 'Fix login bug',
    description: 'Mobile login fix',
    status: 'done',
    priority: 'low',
    dueDate: '2026-12-03',
    isOverdue: false,
    completedAt: '2026-12-03T12:00:00Z',
    assignee: MOCK_USERS[0],
    tags: ['Bug Fix'],
    createdAt: '2026-11-25T10:00:00Z',
    updatedAt: '2026-12-03T12:00:00Z',
    order: 2,
  },
];

describe('TaskStoreService', () => {
  let store: TaskStoreService;
  let apiMock: {
    tasksResource: {
      value: ReturnType<typeof signal<TasksResponse>>;
      isLoading: ReturnType<typeof signal<boolean>>;
      error: ReturnType<typeof signal<unknown>>;
      reload: ReturnType<typeof vi.fn>;
    };
    statisticsResource: {
      value: ReturnType<typeof signal<StatisticsResponse>>;
      isLoading: ReturnType<typeof signal<boolean>>;
      reload: ReturnType<typeof vi.fn>;
    };
    usersResource: { value: ReturnType<typeof signal<Assignee[]>> };
    createTask: ReturnType<typeof vi.fn>;
    updateTask: ReturnType<typeof vi.fn>;
    deleteTask: ReturnType<typeof vi.fn>;
    resetMockData: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    apiMock = {
      tasksResource: {
        value: signal<TasksResponse>({
          tasks: MOCK_TASKS,
          meta: { totalCount: 3, lastUpdated: '' },
        }),
        isLoading: signal(false),
        error: signal(null),
        reload: vi.fn(),
      },
      statisticsResource: {
        value: signal<StatisticsResponse>({ statistics: [], lastUpdated: '' }),
        isLoading: signal(false),
        reload: vi.fn(),
      },
      usersResource: {
        value: signal<Assignee[]>(MOCK_USERS),
      },
      createTask: vi.fn(),
      updateTask: vi.fn(),
      deleteTask: vi.fn(),
      resetMockData: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [TaskStoreService, { provide: TaskApiService, useValue: apiMock }],
    });

    store = TestBed.inject(TaskStoreService);
    TestBed.flushEffects();
  });

  it('loads tasks and computes column groupings and statistics', () => {
    expect(store.tasks().length).toBe(3);
    expect(store.todoTasks().length).toBe(1);
    expect(store.inProgressTasks().length).toBe(1);
    expect(store.doneTasks().length).toBe(1);

    const stats = store.statistics();
    expect(stats.find((s) => s.id === 'stat-001')?.value).toBe(3);
    expect(stats.find((s) => s.id === 'stat-004')?.value).toBe(1);
  });

  it('filters tasks by status, priority, assignee, and search query', () => {
    store.setStatusFilter('todo');
    expect(store.filteredTasks().map((t) => t.id)).toEqual(['t-1']);

    store.resetFilters();
    store.setPriorityFilter('medium');
    expect(store.filteredTasks().map((t) => t.id)).toEqual(['t-2']);

    store.resetFilters();
    store.setAssigneeFilter('user-002');
    expect(store.filteredTasks().map((t) => t.id)).toEqual(['t-1']);

    store.resetFilters();
    store.setSearchQuery('jwt');
    expect(store.filteredTasks().map((t) => t.id)).toEqual(['t-2']);
  });

  it('creates a new task and records activity', async () => {
    const newTask: Task = {
      ...MOCK_TASKS[0],
      id: 't-new',
      title: 'Write docs',
    };
    apiMock.createTask.mockReturnValue(of(newTask));

    const created = await store.createTask({
      title: 'Write docs',
      description: 'API docs',
      priority: 'medium',
      status: 'todo',
      dueDate: '2026-12-15',
      assigneeId: 'user-001',
      tags: ['Docs'],
    });

    expect(created?.id).toBe('t-new');
    expect(store.tasks().some((t) => t.id === 't-new')).toBe(true);
    expect(store.activities()[0].action).toBe('created');
  });

  it('moves task to a new column and rolls back on API failure', async () => {
    const moved = { ...MOCK_TASKS[0], status: 'done' as const };
    apiMock.updateTask.mockReturnValueOnce(of(moved));

    await store.moveTask(MOCK_TASKS[0], 'done', 0);
    expect(store.tasks().find((t) => t.id === 't-1')?.status).toBe('done');

    apiMock.updateTask.mockReturnValueOnce(throwError(() => new Error('Network failure')));
    await store.moveTask(moved, 'todo', 0);
    expect(store.error()).toBe('Network failure');
    expect(store.tasks().find((t) => t.id === 't-1')?.status).toBe('done');
  });

  it('deletes a task', async () => {
    apiMock.deleteTask.mockReturnValue(of({ deletedId: 't-2' }));
    const ok = await store.deleteTask(MOCK_TASKS[1]);
    expect(ok).toBe(true);
    expect(store.tasks().some((t) => t.id === 't-2')).toBe(false);
  });
});
