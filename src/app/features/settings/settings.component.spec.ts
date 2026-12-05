import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { I18nService } from '../../core/services/i18n.service';
import { TaskStoreService } from '../../core/services/task-store.service';
import { ThemeService } from '../../core/services/theme.service';
import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {
  const storeMock = { resetAllData: vi.fn().mockResolvedValue(undefined) };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsComponent],
      providers: [
        ThemeService,
        I18nService,
        { provide: TaskStoreService, useValue: storeMock },
        { provide: MatSnackBar, useValue: { open: vi.fn() } },
      ],
    }).compileComponents();
  });

  it('switches locale and resets mock data', async () => {
    const fixture = TestBed.createComponent(SettingsComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    comp.setLocale('da');
    expect(comp.i18n.locale()).toBe('da');

    await comp.resetData();
    expect(storeMock.resetAllData).toHaveBeenCalled();
  });
});
