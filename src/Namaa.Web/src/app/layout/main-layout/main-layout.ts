import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LanguageService } from '../../core/i18n/language.service';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  selector: 'app-main-layout', standalone: true, imports: [Header, RouterOutlet, Sidebar],
  templateUrl: './main-layout.html', styleUrl: './main-layout.scss', changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  protected readonly language = inject(LanguageService);
  protected readonly sidebarCollapsed = signal(false);
  protected readonly mobileSidebarOpen = signal(false);
  protected readonly isMobile = signal(false);

  constructor() {
    afterNextRender(() => {
      const media = window.matchMedia('(max-width: 60rem)');
      const updateViewport = (event: MediaQueryList | MediaQueryListEvent): void => {
        this.isMobile.set(event.matches);
        if (!event.matches) this.mobileSidebarOpen.set(false);
      };
      const closeOnEscape = (event: KeyboardEvent): void => {
        if (event.key === 'Escape' && this.mobileSidebarOpen()) this.mobileSidebarOpen.set(false);
      };
      updateViewport(media);
      media.addEventListener('change', updateViewport);
      this.document.addEventListener('keydown', closeOnEscape);
      this.destroyRef.onDestroy(() => {
        media.removeEventListener('change', updateViewport);
        this.document.removeEventListener('keydown', closeOnEscape);
      });
    });
  }

  protected toggleSidebar(): void {
    if (this.isMobile()) this.mobileSidebarOpen.update((open) => !open);
    else this.sidebarCollapsed.update((collapsed) => !collapsed);
  }
  protected closeMobileSidebar(): void { this.mobileSidebarOpen.set(false); }
  protected signOut(): void {
    this.auth.logout().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      complete: () => { void this.router.navigate(['/login']); },
    });
  }
}
