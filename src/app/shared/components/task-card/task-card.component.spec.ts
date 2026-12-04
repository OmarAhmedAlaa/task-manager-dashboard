import { TestBed } from '@angular/core/testing';
import { Task } from '../../../core/models';
import { TaskCardComponent } from './task-card.component';

const SAMPLE_TASK: Task = {
  id: 'task-1',
  title: 'Prepare Q4 budget report',
  description: 'Compile financial data',
  status: 'todo',
  priority: 'high',
  dueDate: new Date(Date.now() - 2 * 86_400_000).toISOString().split('T')[0],
  isOverdue: true,
  assignee: {
    id: 'user-002',
    name: 'Sarah Smith',
    avatar: 'SS',
    email: 'sarah@company.com',
  },
  tags: ['Finance'],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('TaskCardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskCardComponent],
    }).compileComponents();
  });

  it('renders task title, overdue styling, and @firstName handle', () => {
    const fixture = TestBed.createComponent(TaskCardComponent);
    fixture.componentRef.setInput('task', SAMPLE_TASK);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.task-card')?.classList.contains('task-card--overdue')).toBe(true);
    expect(el.textContent).toContain('Prepare Q4 budget report');
    expect(el.textContent).toContain('@Sarah');
  });

  it('emits edit when title button is clicked', () => {
    const fixture = TestBed.createComponent(TaskCardComponent);
    fixture.componentRef.setInput('task', SAMPLE_TASK);
    const editSpy = vi.fn();
    fixture.componentInstance.edit.subscribe(editSpy);
    fixture.detectChanges();

    const titleBtn = fixture.nativeElement.querySelector(
      '.task-card__title-btn',
    ) as HTMLButtonElement;
    titleBtn.click();

    expect(editSpy).toHaveBeenCalledWith(SAMPLE_TASK);
  });
});
