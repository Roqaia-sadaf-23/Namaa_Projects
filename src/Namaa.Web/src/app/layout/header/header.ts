import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { LanguageService } from '../../core/i18n/language.service';
import { AuthService, NAMAA_ROLES } from '../../core/auth/auth.service';
import { TranslationKey } from '../../core/i18n/translations';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header', standalone: true, imports: [RouterLink], templateUrl: './header.html', styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  protected readonly language = inject(LanguageService);
  private readonly router = inject(Router);
  private readonly activeRoute = inject(ActivatedRoute);
  protected readonly auth = inject(AuthService);
  protected readonly roles = NAMAA_ROLES;
  readonly collapsed = input(false);
  readonly mobileOpen = input(false);
  readonly isMobile = input(false);
  readonly toggleMenu = output<void>();
  readonly logoutRequested = output<void>();

  private readonly navigationEnd = toSignal(this.router.events.pipe(filter((event) => event instanceof NavigationEnd)), { initialValue: null });
  protected readonly pageTitle = computed(() => {
    this.navigationEnd();
    let route: ActivatedRoute | null = this.activeRoute;
    let title: TranslationKey = 'nav.dashboard';
    while (route) {
      const key = route.snapshot.data['titleKey'];
      if (typeof key === 'string') title = key as TranslationKey;
      route = route.firstChild;
    }
    return this.language.translate(title);
  });
  protected readonly showBreadcrumb = computed(() => this.pageTitle() !== this.language.translate('nav.dashboard'));
}
