import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';

export type SupportedLocale = 'en' | 'da';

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
  da: {
    'app.title': 'Opgavestyring',
    'nav.dashboard': 'Oversigt',
    'nav.tasks': 'Opgaver',
    'nav.calendar': 'Kalender',
    'nav.analytics': 'Analyse',
    'nav.team': 'Team',
    'nav.settings': 'Indstillinger',
    'action.newTask': '+ Ny opgave',
    'search.placeholder': 'Søg opgaver...',
    'filter.all': 'Alle',
    'filter.todo': 'At gøre',
    'filter.inProgress': 'I gang',
    'filter.done': 'Færdig',
    'filter.priority': 'Prioritet',
    'filter.assignee': 'Ansvarlig',
    'column.todo': 'AT GØRE',
    'column.inProgress': 'I GANG',
    'column.done': 'FÆRDIG',
  },
};

/**
 * Lightweight Signal-based internationalization service supporting English and Danish.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private readonly _locale = signal<SupportedLocale>('en');

  readonly locale = this._locale.asReadonly();
  readonly dictionary = computed(() => TRANSLATIONS[this._locale()]);

  constructor() {
    effect(() => {
      const current = this._locale();
      this.document.documentElement.lang = current;
      this.document.documentElement.dir = 'ltr';
    });
  }

  setLocale(locale: SupportedLocale): void {
    this._locale.set(locale);
  }

  t(key: string): string {
    return this.dictionary()[key] ?? key;
  }
}
