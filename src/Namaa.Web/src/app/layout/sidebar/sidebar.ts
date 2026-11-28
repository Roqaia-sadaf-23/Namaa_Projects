import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService, NAMAA_ROLES } from '../../core/auth/auth.service';
import { LanguageService } from '../../core/i18n/language.service';
import { TranslationKey } from '../../core/i18n/translations';

interface NavigationItem { key: TranslationKey; path: string; icon: string; roles: readonly string[]; enabled: boolean; }

@Component({
  selector: 'app-sidebar', standalone: true, imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html', styleUrl: './sidebar.scss', changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {
  protected readonly language = inject(LanguageService);
  private readonly auth = inject(AuthService);
  readonly collapsed = input(false);
  readonly mobileOpen = input(false);
  readonly close = output<void>();
  private readonly allNavigation: readonly NavigationItem[] = [
    { key: 'nav.dashboard', path: '/dashboard', icon: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z', roles: [], enabled: true },
    { key: 'nav.projects', path: '/projects', icon: 'M3 7.5h18v12H3zM8 7.5V5h8v2.5M3 11h18M10 11v2h4v-2', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.ProjectManager], enabled: true },
    { key: 'nav.crm', path: '/crm', icon: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8-3v6m3-3h-6', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.Sales], enabled: false },
    { key: 'nav.finance', path: '/finance', icon: 'M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18M12 3l9 4H3l9-4Z', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.Accountant], enabled: false },
    { key: 'nav.hr', path: '/hr', icon: 'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8 1a3 3 0 1 0 0-6m-8 8c-4 0-6 2-6 5v2h12v-2c0-3-2-5-6-5Zm8 1c3 0 5 1.5 5 4v2h-4', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.HR], enabled: true },
    { key: 'nav.procurement', path: '/procurement', icon: 'M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L20.5 8H6m4 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.Procurement], enabled: false },
  ];
  protected readonly navigation = computed(() => this.allNavigation.filter((item) => this.auth.hasAnyRole(item.roles)));
}
