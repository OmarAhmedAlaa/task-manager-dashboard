import { computed, Injectable, signal } from '@angular/core';

export type SupportedLocale = 'en' | 'es';

const TRANSLATIONS: Record<SupportedLocale, Record<string, string>> = {
  en: {
    'app.title': 'Task Manager',
    'nav.dashboard': 'Dashboard',
    'nav.tasks': 'Tasks',
    'nav.calendar': 'Calendar',
    'nav.analytics': 'Analytics',
    'nav.team': 'Team',
    'nav.settings': 'Settings',
    'action.newTask': '+ New Task',
    'search.placeholder': 'Search tasks...',
    'filter.all': 'All',
    'filter.todo': 'To Do',
    'filter.inProgress': 'In Progress',
    'filter.done': 'Done',
    'filter.priority': 'Priority',
    'filter.assignee': 'Assignee',
    'column.todo': 'TO DO',
    'column.inProgress': 'IN PROGRESS',
    'column.done': 'DONE',
  },
  es: {
    'app.title': 'Gestor de Tareas',
    'nav.dashboard': 'Panel',
    'nav.tasks': 'Tareas',
    'nav.calendar': 'Calendario',
    'nav.analytics': 'Analítica',
    'nav.team': 'Equipo',
    'nav.settings': 'Ajustes',
    'action.newTask': '+ Nueva Tarea',
    'search.placeholder': 'Buscar tareas...',
    'filter.all': 'Todas',
    'filter.todo': 'Por Hacer',
    'filter.inProgress': 'En Progreso',
    'filter.done': 'Completadas',
    'filter.priority': 'Prioridad',
    'filter.assignee': 'Asignado',
    'column.todo': 'POR HACER',
    'column.inProgress': 'EN PROGRESO',
    'column.done': 'COMPLETADAS',
  },
};

/**
 * Lightweight Signal-based internationalization service supporting English and Spanish.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly _locale = signal<SupportedLocale>('en');

  readonly locale = this._locale.asReadonly();
  readonly dictionary = computed(() => TRANSLATIONS[this._locale()]);

  setLocale(locale: SupportedLocale): void {
    this._locale.set(locale);
  }

  t(key: string): string {
    return this.dictionary()[key] ?? key;
  }
}
