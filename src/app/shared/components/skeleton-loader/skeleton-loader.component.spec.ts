import { TestBed } from '@angular/core/testing';
import { SkeletonLoaderComponent } from './skeleton-loader.component';

describe('SkeletonLoaderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonLoaderComponent],
    }).compileComponents();
  });

  it('renders stat skeletons and kanban board skeletons by default', () => {
    const fixture = TestBed.createComponent(SkeletonLoaderComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.skeleton-stat').length).toBe(4);
    expect(el.querySelectorAll('.skeleton-column').length).toBe(3);
  });

  it('hides board skeletons when showBoard is false', () => {
    const fixture = TestBed.createComponent(SkeletonLoaderComponent);
    fixture.componentRef.setInput('showBoard', false);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.skeleton-column').length).toBe(0);
  });
});
