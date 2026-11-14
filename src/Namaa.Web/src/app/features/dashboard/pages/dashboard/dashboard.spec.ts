import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../../../../core/i18n/language.service';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should preserve the existing project statistics', () => {
    const fixture = TestBed.createComponent(Dashboard);
    const component = fixture.componentInstance;

    expect(component.projects()).toHaveLength(3);
    expect(component.totalProjects()).toBe(3);
    expect(component.activeProjects()).toBe(1);
    expect(component.completedProjects()).toBe(1);
  });

  it('should render Arabic and English labels reactively', () => {
    const fixture = TestBed.createComponent(Dashboard);
    const language = TestBed.inject(LanguageService);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('لوحة التحكم');
    expect(fixture.nativeElement.textContent).toContain('إجمالي المشاريع');

    language.toggle();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Dashboard');
    expect(fixture.nativeElement.textContent).toContain('Total projects');
    expect(fixture.nativeElement.textContent).toContain('Active');
    expect(fixture.nativeElement.textContent).toContain('Planned');
  });

  it('should format statistics using the active language', () => {
    const fixture = TestBed.createComponent(Dashboard);
    const language = TestBed.inject(LanguageService);
    fixture.detectChanges();

    let values = Array.from(
      fixture.nativeElement.querySelectorAll('.stat-card strong') as NodeListOf<HTMLElement>,
    ).map((element) => element.textContent?.trim());
    expect(values).toEqual([
      new Intl.NumberFormat('ar-SA').format(3),
      new Intl.NumberFormat('ar-SA').format(1),
      new Intl.NumberFormat('ar-SA').format(1),
    ]);

    language.toggle();
    fixture.detectChanges();
    values = Array.from(
      fixture.nativeElement.querySelectorAll('.stat-card strong') as NodeListOf<HTMLElement>,
    ).map((element) => element.textContent?.trim());
    expect(values).toEqual(['3', '1', '1']);
  });
});
