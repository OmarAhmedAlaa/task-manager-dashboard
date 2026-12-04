import { RelativeDueDatePipe } from './relative-due-date.pipe';

describe('RelativeDueDatePipe', () => {
  const pipe = new RelativeDueDatePipe();

  const offsetDate = (days: number): string => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  it('formats overdue tasks with days count', () => {
    expect(
      pipe.transform({
        status: 'todo',
        dueDate: offsetDate(-2),
        isOverdue: true,
      }),
    ).toBe('⚠️ Overdue by 2 days');
  });

  it('formats singular overdue day', () => {
    expect(
      pipe.transform({
        status: 'in_progress',
        dueDate: offsetDate(-1),
        isOverdue: true,
      }),
    ).toBe('⚠️ Overdue by 1 day');
  });

  it('formats upcoming tasks due today, tomorrow, in 1 week, and N days', () => {
    expect(pipe.transform({ status: 'todo', dueDate: offsetDate(0) })).toBe('📅 Due today');
    expect(pipe.transform({ status: 'todo', dueDate: offsetDate(1) })).toBe('📅 Due tomorrow');
    expect(pipe.transform({ status: 'todo', dueDate: offsetDate(7) })).toBe('📅 Due in 1 week');
    expect(pipe.transform({ status: 'todo', dueDate: offsetDate(3) })).toBe('📅 Due in 3 days');
  });

  it('formats done tasks using completedAt', () => {
    const todayIso = new Date().toISOString();
    expect(pipe.transform({ status: 'done', dueDate: offsetDate(-1), completedAt: todayIso })).toBe(
      '✅ Completed today',
    );
  });
});
