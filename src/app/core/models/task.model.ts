/**
 * Represents the workflow status of a task.
 */
export type TaskStatus = 'todo' | 'in_progress' | 'done';

/**
 * Represents the urgency level of a task.
 */
export type TaskPriority = 'high' | 'medium' | 'low';

/**
 * Represents the direction of a metric change in statistics cards.
 */
export type ChangeType = 'positive' | 'negative' | 'neutral';

/**
 * Represents a team member who can be assigned to tasks.
 */
export interface Assignee {
  id: string;
  name: string;
  avatar: string;
  email: string;
  role?: string;
}

/**
 * Core task entity matching the mock API contract.
 */
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  isOverdue?: boolean;
  completedAt?: string;
  assignee: Assignee;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  order?: number;
}

/**
 * Response payload returned by the tasks endpoint.
 */
export interface TasksResponse {
  tasks: Task[];
  meta: {
    totalCount: number;
    lastUpdated: string;
  };
}

/**
 * Dashboard KPI card metric item.
 */
export interface Statistic {
  id: string;
  title: string;
  icon: string;
  value: number;
  change: string;
  changeLabel: string;
  changeType: ChangeType;
  color: string;
}

/**
 * Response payload returned by the statistics endpoint.
 */
export interface StatisticsResponse {
  statistics: Statistic[];
  lastUpdated: string;
}

/**
 * Activity feed entry recording recent task mutations.
 */
export interface ActivityItem {
  id: string;
  taskId: string;
  taskTitle: string;
  action: 'created' | 'updated' | 'moved' | 'deleted' | 'completed';
  actor: string;
  details: string;
  timestamp: string;
}

/**
 * Active filter criteria applied across the dashboard and task views.
 */
export interface TaskFilterState {
  status: TaskStatus | 'all';
  priority: TaskPriority | 'all';
  assigneeId: string | 'all';
  searchQuery: string;
}

/**
 * DTO used when creating a new task via reactive forms.
 */
export interface CreateTaskDto {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assigneeId: string;
  tags: string[];
}

/**
 * DTO used when updating an existing task.
 */
export interface UpdateTaskDto extends Partial<CreateTaskDto> {
  id: string;
  order?: number;
}
