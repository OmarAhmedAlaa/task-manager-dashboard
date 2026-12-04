import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TaskStoreService } from '../../core/services/task-store.service';
import { CalendarViewComponent } from './calendar-view.component';

describe('CalendarViewComponent', () => {
  beforeEach(async () => {
    const storeMock = {
      filteredTasks: signal([
        {
          id: 't1',
          title: 'Task A',
          description: 'Desc',
          status: 'todo' as const,
          priority: 'high' as const,
          dueDate: '2026-12-10',
          assignee: { id: 'u1', name: 'John Doe', avatar: 'JD', email: 'john@company.com' },
          tags: ['Dev'],
          createdAt: '',
          updatedAt: '',
        },
      ]),
    };

    await TestBed.configureTestingModule({
      imports: [CalendarViewComponent],
      providers: [{ provide: TaskStoreService, useValue: storeMock }],
    }).compileComponents();
  });

  it('groups tasks chronologically by due date', () => {
    const fixture = TestBed.createComponent(CalendarViewComponent);
    fixture.detectChanges();

    const groups = fixture.componentInstance.groupedByDate();
    expect(groups.length).toBe(1);
    expect(groups[0].date).toBe('2026-12-10');
  });
});
