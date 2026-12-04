import { Pipe, PipeTransform } from '@angular/core';
import { Task } from '../../core/models';

/**
 * Formats a task's due date or completion timestamp into a human-friendly
 * relative label matching the dashboard card specification.
 */
@Pipe({
  name: 'relativeDueDate',
  standalone: true,
})
export class RelativeDueDatePipe implements PipeTransform {
  transform(task: Pick<Task, 'status' | 'dueDate' | 'isOverdue' | 'completedAt'>): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (task.status === 'done') {
      const refDate = task.completedAt ? new Date(task.completedAt) : new Date(task.dueDate);
      refDate.setHours(0, 0, 0, 0);
      const diffDays = Math.round((today.getTime() - refDate.getTime()) / 86_400_000);
      if (diffDays <= 0) {
        return '✅ Completed today';
      }
      if (diffDays === 1) {
        return '✅ Completed yesterday';
      }
      return `✅ Completed ${diffDays} days ago`;
    }

    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    const diffDays = Math.round((due.getTime() - today.getTime()) / 86_400_000);

    if (diffDays < 0 || task.isOverdue) {
      const overdueDays = Math.max(1, Math.abs(diffDays));
      return `⚠️ Overdue by ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'}`;
    }
    if (diffDays === 0) {
      return '📅 Due today';
    }
    if (diffDays === 1) {
      return '📅 Due tomorrow';
    }
    if (diffDays === 7) {
      return '📅 Due in 1 week';
    }
    return `📅 Due in ${diffDays} days`;
  }
}
