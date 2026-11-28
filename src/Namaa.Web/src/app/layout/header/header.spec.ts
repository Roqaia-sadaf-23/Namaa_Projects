import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { HeaderComponent } from './header';

describe('HeaderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render translated header labels', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('مساحة العمل');
    expect(fixture.nativeElement.textContent).toContain('لوحة المعلومات');
  });

  it('should toggle the active language', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    const language = TestBed.inject(LanguageService);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.language-button') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    expect(language.language()).toBe('en');
    expect(fixture.nativeElement.textContent).toContain('Workspace');
    expect(button.getAttribute('aria-label')).toBe('التبديل إلى العربية');
  });

  it('should emit menu toggles with an accessible mobile label', () => {
    const fixture = TestBed.createComponent(HeaderComponent);
    const menuToggle = vi.fn();
    fixture.componentInstance.menuToggle.subscribe(menuToggle);
    fixture.componentRef.setInput('isMobile', true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.menu-button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('فتح القائمة الرئيسية');
    expect(button.getAttribute('aria-expanded')).toBe('false');

    button.click();

    expect(menuToggle).toHaveBeenCalledOnce();
  });
});
