import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TaskStoreService } from '../../core/services/task-store.service';
import { TeamComponent } from './team.component';

describe('TeamComponent', () => {
  const routerSpy = { navigate: vi.fn() };
  const storeMock = {
    users: signal([
      { id: 'user-001', name: 'John Doe', avatar: 'JD', email: 'john@company.com', role: 'Lead' },
    ]),
    tasks: signal([
      {
        id: 't1',
        title: 'Task 1',
        description: 'Desc',
        status: 'in_progress' as const,
        priority: 'high' as const,
        dueDate: '2026-12-10',
        assignee: { id: 'user-001', name: 'John Doe', avatar: 'JD', email: 'john@company.com' },
        tags: ['Dev'],
        createdAt: '',
        updatedAt: '',
      },
    ]),
    setAssigneeFilter: vi.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamComponent],
      providers: [
        { provide: TaskStoreService, useValue: storeMock },
        { provide: Router, useValue: routerSpy },
      ],
    }).compileComponents();
  });

  it('computes team workload and navigates to filtered dashboard', () => {
    const fixture = TestBed.createComponent(TeamComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.teamStats()[0].inProgress).toBe(1);
    fixture.componentInstance.viewMemberTasks('user-001');
    expect(storeMock.setAssigneeFilter).toHaveBeenCalledWith('user-001');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/dashboard']);
  });
});
