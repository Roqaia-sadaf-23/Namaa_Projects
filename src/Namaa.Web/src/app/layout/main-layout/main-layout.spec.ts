import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MainLayout } from './main-layout';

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

describe('MainLayout', () => {
  let mobileViewport: boolean;

  beforeEach(async () => {
    mobileViewport = false;
    const mediaQuery = {
      get matches() {
        return mobileViewport;
      },
      media: '(max-width: 60rem)',
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    } as unknown as MediaQueryList;

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: vi.fn(() => mediaQuery),
    });

    await TestBed.configureTestingModule({
      imports: [MainLayout],
      providers: [provideRouter(TEST_ROUTES)],
    }).compileComponents();
  });

  async function createLayout(isMobile: boolean) {
    mobileViewport = isMobile;
    const fixture = TestBed.createComponent(MainLayout);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('should collapse and expand the desktop sidebar', async () => {
    const fixture = await createLayout(false);
    const menuButton = fixture.nativeElement.querySelector('.menu-button') as HTMLButtonElement;

    menuButton.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.app-shell').classList).toContain(
      'sidebar-collapsed',
    );

    menuButton.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.app-shell').classList).not.toContain(
      'sidebar-collapsed',
    );
  });

  it('should open and close the mobile sidebar with its backdrop', async () => {
    const fixture = await createLayout(true);
    const menuButton = fixture.nativeElement.querySelector('.menu-button') as HTMLButtonElement;
    const sidebar = fixture.nativeElement.querySelector('.sidebar-region') as HTMLElement;

    expect(sidebar.getAttribute('aria-hidden')).toBe('true');
    menuButton.click();
    fixture.detectChanges();

    expect(sidebar.classList).toContain('mobile-open');
    const backdrop = fixture.nativeElement.querySelector('.sidebar-backdrop') as HTMLButtonElement;
    expect(backdrop).not.toBeNull();

    backdrop.click();
    fixture.detectChanges();
    expect(sidebar.classList).not.toContain('mobile-open');
  });

  it('should close the mobile sidebar with Escape', async () => {
    const fixture = await createLayout(true);
    const menuButton = fixture.nativeElement.querySelector('.menu-button') as HTMLButtonElement;
    menuButton.click();
    fixture.detectChanges();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.sidebar-region').classList).not.toContain(
      'mobile-open',
    );
  });

  it('should close the mobile sidebar after navigation selection', async () => {
    const fixture = await createLayout(true);
    const menuButton = fixture.nativeElement.querySelector('.menu-button') as HTMLButtonElement;
    menuButton.click();
    fixture.detectChanges();

    const navigationLink = fixture.nativeElement.querySelector(
      '.navigation-link',
    ) as HTMLAnchorElement;
    navigationLink.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.sidebar-region').classList).not.toContain(
      'mobile-open',
    );
  });
});
