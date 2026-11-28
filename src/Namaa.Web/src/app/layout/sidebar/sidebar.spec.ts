import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { SidebarComponent } from './sidebar';

@Component({ template: '' })
class RouteStub {}

const TEST_ROUTES = [
  { path: 'dashboard', component: RouteStub },
  { path: 'projects', component: RouteStub },
  { path: 'crm', component: RouteStub },
  { path: 'finance', component: RouteStub },
  { path: 'hr', component: RouteStub },
  { path: 'procurement', component: RouteStub },
];

describe('SidebarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter(TEST_ROUTES)],
    }).compileComponents();
  });

  it('should render all translated navigation labels', () => {
    const fixture = TestBed.createComponent(SidebarComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('لوحة المعلومات');
    expect(text).toContain('إدارة المشاريع');
    expect(text).toContain('إدارة العملاء والمبيعات');
    expect(text).toContain('المالية والمحاسبة');
    expect(text).toContain('الموارد البشرية');
    expect(text).toContain('المشتريات والإدارة');
  });

  it('should react to language changes', () => {
    const fixture = TestBed.createComponent(SidebarComponent);
    const language = TestBed.inject(LanguageService);
    fixture.detectChanges();

    language.toggle();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Dashboard');
    expect(text).toContain('Project Management');
    expect(text).toContain('CRM & Sales');
  });

  it('should highlight the active route and emit navigation actions', async () => {
    const fixture = TestBed.createComponent(SidebarComponent);
    const router = TestBed.inject(Router);
    const navigationSelected = vi.fn();
    const closeRequested = vi.fn();
    fixture.componentInstance.navigationSelected.subscribe(navigationSelected);
    fixture.componentInstance.closeRequested.subscribe(closeRequested);
    fixture.detectChanges();

    await router.navigateByUrl('/crm');
    fixture.detectChanges();

    const crmLink = fixture.nativeElement.querySelector('a[href="/crm"]') as HTMLAnchorElement;
    expect(crmLink.classList.contains('active')).toBe(true);
    expect(crmLink.getAttribute('aria-current')).toBe('page');

    crmLink.click();
    const closeButton = fixture.nativeElement.querySelector('.mobile-close') as HTMLButtonElement;
    closeButton.click();

    expect(navigationSelected).toHaveBeenCalledOnce();
    expect(closeRequested).toHaveBeenCalledOnce();
  });
});
