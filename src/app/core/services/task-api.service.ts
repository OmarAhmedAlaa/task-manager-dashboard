import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Assignee,
  CreateTaskDto,
  StatisticsResponse,
  Task,
  TasksResponse,
  UpdateTaskDto,
} from '../models';

/**
 * API service encapsulating reactive `httpResource` endpoints for reads
 * and `HttpClient` methods for task mutations.
 */
@Injectable({ providedIn: 'root' })
export class TaskApiService {
  private readonly http = inject(HttpClient);

  /**
   * Reactive HTTP resource for fetching all tasks.
   */
  readonly tasksResource = httpResource<TasksResponse>(() => '/api/tasks', {
    defaultValue: { tasks: [], meta: { totalCount: 0, lastUpdated: '' } },
  });

  /**
   * Reactive HTTP resource for fetching dashboard statistics.
   */
  readonly statisticsResource = httpResource<StatisticsResponse>(() => '/api/statistics', {
    defaultValue: { statistics: [], lastUpdated: '' },
  });

  /**
   * Reactive HTTP resource for fetching assignable team members.
   */
  readonly usersResource = httpResource<Assignee[]>(() => '/api/users', {
    defaultValue: [],
  });

  /**
   * Creates a new task on the backend.
   */
  createTask(dto: CreateTaskDto): Observable<Task> {
    return this.http.post<Task>('/api/tasks', dto);
  }

  /**
   * Updates an existing task's properties or status.
   */
  updateTask(dto: UpdateTaskDto): Observable<Task> {
    return this.http.patch<Task>(`/api/tasks/${dto.id}`, dto);
  }

  /**
   * Deletes a task by its identifier.
   */
  deleteTask(id: string): Observable<{ deletedId: string }> {
    return this.http.delete<{ deletedId: string }>(`/api/tasks/${id}`);
  }

  /**
   * Resets mock backend storage back to the generated JSON seed data.
   */
  resetMockData(): Observable<{ reset: boolean }> {
    return this.http.post<{ reset: boolean }>('/api/reset', {});
  }
}
