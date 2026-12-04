import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TaskFormDialogComponent } from './task-form-dialog.component';

describe('TaskFormDialogComponent', () => {
  const dialogRefSpy = { close: vi.fn() };

  beforeEach(async () => {
    dialogRefSpy.close.mockReset();
    await TestBed.configureTestingModule({
      imports: [TaskFormDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            users: [{ id: 'user-001', name: 'John Doe', avatar: 'JD', email: 'john@company.com' }],
          },
        },
      ],
    }).compileComponents();
  });

  it('validates required fields and submits valid DTO', () => {
    const fixture = TestBed.createComponent(TaskFormDialogComponent);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    expect(comp.form.invalid).toBe(true);

    comp.form.controls.title.setValue('Build unit tests');
    comp.form.controls.description.setValue('Achieve 80% code coverage');
    comp.addTagControl();
    comp.tagsArray.at(1).setValue('Testing');

    expect(comp.form.valid).toBe(true);
    comp.onSubmit();

    expect(dialogRefSpy.close).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Build unit tests',
        tags: ['Frontend', 'Testing'],
      }),
    );
  });

  it('removes dynamic tag controls down to minimum of 1', () => {
    const fixture = TestBed.createComponent(TaskFormDialogComponent);
    const comp = fixture.componentInstance;
    comp.addTagControl();
    expect(comp.tagsArray.length).toBe(2);

    comp.removeTagControl(1);
    expect(comp.tagsArray.length).toBe(1);

    comp.removeTagControl(0);
    expect(comp.tagsArray.length).toBe(1);
  });
});
