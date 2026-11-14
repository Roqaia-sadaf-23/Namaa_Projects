import { TestBed } from '@angular/core/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import { LanguageService } from '../../../../core/i18n/language.service';
import { Project } from '../../../../core/models/project.model';
import { ProjectApi } from '../../../../core/services/project-api';
import { ProjectList } from './project-list';

const PROJECTS: Project[] = [
  {
    id: 1,
    customerId: 42,
    sourceQuotationId: null,
    projectManagerId: null,
    projectCode: 'PRJ-001',
    name: 'Alpha Project',
    description: null,
    location: null,
    startDate: null,
    endDate: null,
    actualCompletionDate: null,
    status: 1,
    progressPercentage: 25,
    budgetAmount: 1234.5,
    createdByUserId: 7,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: null,
    rowVersion: 'v1',
  },
  {
    id: 2,
    customerId: 84,
    sourceQuotationId: null,
    projectManagerId: null,
    projectCode: 'PRJ-002',
    name: 'Beta Project',
    description: null,
    location: null,
    startDate: null,
    endDate: null,
    actualCompletionDate: null,
    status: 3,
    progressPercentage: 100,
    budgetAmount: 5000,
    createdByUserId: 7,
    createdAt: '2026-01-02T00:00:00Z',
    updatedAt: null,
    rowVersion: 'v2',
  },
];

describe('ProjectList', () => {
  let getProjects: ReturnType<typeof vi.fn<() => Observable<Project[]>>>;

  beforeEach(async () => {
    getProjects = vi.fn<() => Observable<Project[]>>().mockReturnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ProjectList],
      providers: [{ provide: ProjectApi, useValue: { getProjects } }],
    }).compileComponents();
  });

  it('should expose loading and then render loaded projects', () => {
    const projectsSubject = new Subject<Project[]>();
    getProjects.mockReturnValue(projectsSubject.asObservable());
    const fixture = TestBed.createComponent(ProjectList);
    fixture.detectChanges();

    expect(getProjects).toHaveBeenCalledOnce();
    expect(fixture.componentInstance.loading()).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'جاري تحميل المشاريع',
    );

    projectsSubject.next(PROJECTS);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.projects()).toEqual(PROJECTS);
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('should filter projects by name or code', () => {
    getProjects.mockReturnValue(of(PROJECTS));
    const fixture = TestBed.createComponent(ProjectList);
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    input.value = 'PRJ-002';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.componentInstance.filteredProjects()).toEqual([PROJECTS[1]]);
    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(1);
    expect(rows[0].textContent).toContain('Beta Project');
  });

  it('should render the localized empty state', () => {
    const fixture = TestBed.createComponent(ProjectList);
    const language = TestBed.inject(LanguageService);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('لا توجد مشاريع مطابقة.');

    language.toggle();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No matching projects.');
  });

  it('should translate API errors and retry loading', () => {
    getProjects
      .mockReturnValueOnce(throwError(() => new Error('API unavailable')))
      .mockReturnValueOnce(of([PROJECTS[0]]));
    const fixture = TestBed.createComponent(ProjectList);
    const language = TestBed.inject(LanguageService);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'تعذر تحميل المشاريع',
    );

    language.toggle();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Unable to load projects',
    );

    const retry = fixture.nativeElement.querySelector('[role="alert"] button') as HTMLButtonElement;
    retry.click();
    fixture.detectChanges();

    expect(getProjects).toHaveBeenCalledTimes(2);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Alpha Project');
  });

  it('should translate statuses and format percentages and currency', () => {
    getProjects.mockReturnValue(of([PROJECTS[0]]));
    const fixture = TestBed.createComponent(ProjectList);
    const language = TestBed.inject(LanguageService);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('قيد التنفيذ');

    language.toggle();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    const percentage = new Intl.NumberFormat('en-US', {
      style: 'percent',
      maximumFractionDigits: 2,
    }).format(0.25);
    const currency = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'SAR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(1234.5);

    expect(text).toContain('In progress');
    expect(text).toContain(percentage);
    expect(text).toContain(currency);
  });
});
