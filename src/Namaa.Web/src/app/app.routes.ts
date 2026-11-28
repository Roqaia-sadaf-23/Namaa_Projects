import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard, guestGuard, roleGuard } from './core/auth/auth.guards';
import { NAMAA_ROLES } from './core/auth/auth.models';

export const routes: Routes = [
  {
    path: 'login', canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/login/login').then((m) => m.Login),
  },
  {
    path: 'forbidden', canActivate: [authGuard],
    loadComponent: () => import('./features/auth/pages/forbidden/forbidden').then((m) => m.Forbidden),
  },
  {
    path: '', canActivate: [authGuard],
    component: MainLayout,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'projects',
        canActivate: [roleGuard],
        data: { titleKey: 'projectList.title', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.ProjectManager] },
        loadComponent: () =>
          import('./features/projects/pages/project-list/project-list').then((m) => m.ProjectList),
      },
      {
        path: 'hr',
        canActivate: [roleGuard],
        data: { titleKey: 'nav.hr', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.HR] },
        loadComponent: () => import('./features/human-resources/pages/hr-directory/hr-directory').then((m) => m.HrDirectory),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
