import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { Task } from '../../core/models';
import { I18nService } from '../../core/services/i18n.service';
import { TaskStoreService } from '../../core/services/task-store.service';
import { DashboardComponent } from './dashboard.component';

const MOCK_TASK: Task = {
  id: 'task-001',
  title: 'Design homepage',
  description: 'Create wireframes',
  status: 'todo',
  priority: 'high',
  dueDate: '2026-12-10',
  isOverdue: false,
  assignee: { id: 'user-001', name: 'John Doe', avatar: 'JD', email: 'john@company.com' },
  tags: ['Design'],
  createdAt: '2026-12-01T10:00:00Z',
  updatedAt: '2026-12-01T10:00:00Z',
};

describe('DashboardComponent', () => {
  const dialogSpy = { open: vi.fn() };
  const snackSpy = { open: vi.fn() };
  let storeMock: {
    tasks: ReturnType<typeof signal<Task[]>>;
    todoTasks: ReturnType<typeof signal<Task[]>>;
    inProgressTasks: ReturnType<typeof signal<Task[]>>;
    doneTasks: ReturnType<typeof signal<Task[]>>;
    statistics: ReturnType<typeof signal>;
    statusCounts: ReturnType<typeof signal>;
    activities: ReturnType<typeof signal>;
    users: ReturnType<typeof signal>;
    filters: ReturnType<typeof signal>;
    isLoading: ReturnType<typeof signal<boolean>>;
    error: ReturnType<typeof signal<string | null>>;
    setStatusFilter: ReturnType<typeof vi.fn>;
    setPriorityFilter: ReturnType<typeof vi.fn>;
    setAssigneeFilter: ReturnType<typeof vi.fn>;
    refresh: ReturnType<typeof vi.fn>;
    moveTask: ReturnType<typeof vi.fn>;
    createTask: ReturnType<typeof vi.fn>;
    updateTask: ReturnType<typeof vi.fn>;
    deleteTask: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    dialogSpy.open.mockReset();
    snackSpy.open.mockReset();

    storeMock = {
      tasks: signal([MOCK_TASK]),
      todoTasks: signal([MOCK_TASK]),
      inProgressTasks: signal([]),
      doneTasks: signal([]),
      statistics: signal([
        {
          id: 'stat-001',
          title: 'Total Tasks',
          icon: '📊',
          value: 1,
          change: '+1',
          changeLabel: 'today',
          changeType: 'positive' as const,
          color: '#1976D2',
        },
      ]),
      statusCounts: signal({ all: 1, todo: 1, in_progress: 0, done: 0, overdue: 0 }),
      activities: signal([]),
      users: signal([MOCK_TASK.assignee]),
      filters: signal({
        status: 'all' as const,
        priority: 'all' as const,
        assigneeId: 'all' as const,
        searchQuery: '',
      }),
      isLoading: signal(false),
      error: signal(null),
      setStatusFilter: vi.fn(),
      setPriorityFilter: vi.fn(),
      setAssigneeFilter: vi.fn(),
      refresh: vi.fn(),
      moveTask: vi.fn(),
      createTask: vi.fn().mockResolvedValue(MOCK_TASK),
      updateTask: vi.fn().mockResolvedValue(MOCK_TASK),
      deleteTask: vi.fn().mockResolvedValue(true),
    };

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        I18nService,
        { provide: TaskStoreService, useValue: storeMock },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: MatSnackBar, useValue: snackSpy },
      ],
    }).compileComponents();
  });

  it('renders KPI cards and Kanban columns', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('app-stat-card').length).toBe(1);
    expect(el.querySelectorAll('.kanban-column').length).toBe(3);
    expect(el.textContent).toContain('Design homepage');
  });

  it('opens create, edit, and delete dialogs and delegates to store', async () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const comp = fixture.componentInstance;

    dialogSpy.open.mockReturnValue({ afterClosed: () => of({ title: 'New' }) });
    await comp.openCreateDialog();
    expect(storeMock.createTask).toHaveBeenCalled();

    await comp.openEditDialog(MOCK_TASK);
    expect(storeMock.updateTask).toHaveBeenCalled();

    dialogSpy.open.mockReturnValue({ afterClosed: () => of(true) });
    await comp.confirmDelete(MOCK_TASK);
    expect(storeMock.deleteTask).toHaveBeenCalledWith(MOCK_TASK);

    comp.onQuickStatusChange({ task: MOCK_TASK, status: 'done' });
    expect(storeMock.moveTask).toHaveBeenCalledWith(MOCK_TASK, 'done', 0);
  });
});
