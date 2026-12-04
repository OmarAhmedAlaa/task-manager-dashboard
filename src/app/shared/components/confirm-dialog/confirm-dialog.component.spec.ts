import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  const dialogRefSpy = { close: vi.fn() };

  beforeEach(async () => {
    dialogRefSpy.close.mockReset();
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            title: 'Delete Task',
            message: 'Are you sure?',
            confirmText: 'Delete',
            destructive: true,
          },
        },
      ],
    }).compileComponents();
  });

  it('renders dialog content and closes with boolean result', () => {
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll(
      'button',
    ) as NodeListOf<HTMLButtonElement>;
    buttons[0].click();
    expect(dialogRefSpy.close).toHaveBeenCalledWith(false);

    buttons[1].click();
    expect(dialogRefSpy.close).toHaveBeenCalledWith(true);
  });
});
