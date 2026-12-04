import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { TaskStoreService } from '../../core/services/task-store.service';

/**
 * Team directory view displaying assignable members and their live task workload.
 */
@Component({
  selector: 'app-team',
  standalone: true,
  imports: [MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="team-page tm-fade-in">
      <header>
        <h1 class="page-title">Team Members</h1>
        <p class="page-subtitle">View workload distribution and filter tasks by team member.</p>
      </header>

      <div class="team-grid">
        @for (member of teamStats(); track member.id) {
          <article class="member-card">
            <div class="member-header">
              <div class="member-avatar" aria-hidden="true">{{ member.avatar }}</div>
              <div>
                <h2 class="member-name">{{ member.name }}</h2>
                <p class="member-role">{{ member.role ?? 'Team Member' }}</p>
                <p class="member-email">{{ member.email }}</p>
              </div>
            </div>

            <div class="member-metrics">
              <div class="metric">
                <span class="metric-value">{{ member.total }}</span>
                <span class="metric-label">Assigned</span>
              </div>
              <div class="metric">
                <span class="metric-value">{{ member.inProgress }}</span>
                <span class="metric-label">In Progress</span>
              </div>
              <div class="metric">
                <span class="metric-value">{{ member.done }}</span>
                <span class="metric-label">Completed</span>
              </div>
            </div>

            <button
              mat-stroked-button
              color="primary"
              type="button"
              (click)="viewMemberTasks(member.id)"
            >
              View Tasks
            </button>
          </article>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .team-page {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      .page-title {
        margin: 0;
        font-size: 20px;
        font-weight: 700;
      }

      .page-subtitle {
        margin: 4px 0 0;
        font-size: 13px;
        color: var(--tm-text-secondary);
      }

      .team-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 20px;
      }

      .member-card {
        background: var(--tm-bg-surface);
        border-radius: var(--tm-radius-md);
        box-shadow: var(--tm-shadow-sm);
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .member-header {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .member-avatar {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: var(--tm-primary);
        color: #ffffff;
        font-weight: 700;
        font-size: 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .member-name {
        margin: 0;
        font-size: 15px;
        font-weight: 700;
      }

      .member-role,
      .member-email {
        margin: 2px 0 0;
        font-size: 12px;
        color: var(--tm-text-secondary);
      }

      .member-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        padding: 12px 0;
        border-top: 1px solid var(--tm-border);
        border-bottom: 1px solid var(--tm-border);
        text-align: center;
      }

      .metric {
        display: flex;
        flex-direction: column;
      }

      .metric-value {
        font-size: 18px;
        font-weight: 700;
      }

      .metric-label {
        font-size: 11px;
        color: var(--tm-text-secondary);
      }
    `,
  ],
})
export class TeamComponent {
  private readonly store = inject(TaskStoreService);
  private readonly router = inject(Router);

  readonly teamStats = computed(() => {
    const tasks = this.store.tasks();
    return this.store.users().map((user) => {
      const assigned = tasks.filter((t) => t.assignee.id === user.id);
      return {
        ...user,
        total: assigned.length,
        inProgress: assigned.filter((t) => t.status === 'in_progress').length,
        done: assigned.filter((t) => t.status === 'done').length,
      };
    });
  });

  viewMemberTasks(userId: string): void {
    this.store.setAssigneeFilter(userId);
    void this.router.navigate(['/dashboard']);
  }
}
