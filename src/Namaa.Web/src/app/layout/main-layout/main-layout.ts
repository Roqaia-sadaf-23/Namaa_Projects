import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { HeaderComponent } from '../header/header';
import { SidebarComponent } from '../sidebar/sidebar';

@Component({
  selector: 'app-main-layout',
  imports: [HeaderComponent, RouterOutlet, SidebarComponent],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayout {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  protected readonly language = inject(LanguageService);

  protected readonly sidebarCollapsed = signal(false);
  protected readonly mobileSidebarOpen = signal(false);
  protected readonly isMobile = signal(false);

  constructor() {
    afterNextRender(() => {
      const mediaQuery = window.matchMedia('(max-width: 60rem)');

      const updateViewport = (event: MediaQueryList | MediaQueryListEvent): void => {
        this.isMobile.set(event.matches);

        if (!event.matches) {
          this.mobileSidebarOpen.set(false);
        }
      };

      const closeOnEscape = (event: KeyboardEvent): void => {
        if (event.key === 'Escape' && this.isMobile() && this.mobileSidebarOpen()) {
          event.preventDefault();
          this.mobileSidebarOpen.set(false);
        }
      };

      updateViewport(mediaQuery);
      mediaQuery.addEventListener('change', updateViewport);
      this.document.addEventListener('keydown', closeOnEscape);

      this.destroyRef.onDestroy(() => {
        mediaQuery.removeEventListener('change', updateViewport);
        this.document.removeEventListener('keydown', closeOnEscape);
      });
    });
  }

  protected toggleSidebar(): void {
    if (this.isMobile()) {
      this.mobileSidebarOpen.update((isOpen) => !isOpen);
      return;
    }

    this.sidebarCollapsed.update((isCollapsed) => !isCollapsed);
  }

  protected closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }
}
