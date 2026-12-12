import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard, guestGuard, roleGuard } from './core/auth/auth.guards';
import { NAMAA_ROLES } from './core/auth/auth.models';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/pages/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/pages/register/register').then((m) => m.Register),
  },
  {
    path: 'forbidden', //canActivate: [authGuard],
    loadComponent: () =>
      import('./features/auth/pages/forbidden/forbidden').then((m) => m.Forbidden),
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
        path: 'projects/:id',
        canActivate: [roleGuard],
        data: { titleKey: 'projectDetail.title', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.ProjectManager] },
        loadComponent: () => import('./features/projects/pages/project-detail/project-detail').then((m) => m.ProjectDetail),
      },
      {
        path: 'projects',
        canActivate: [roleGuard],
        data: {
          titleKey: 'projectList.title',
          roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.ProjectManager],
        },
        loadComponent: () =>
          import('./features/projects/pages/project-list/project-list').then((m) => m.ProjectList),
      },
      {
        path: 'hr',
        canActivate: [roleGuard],
        data: { titleKey: 'nav.hr', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.HR] },
        loadComponent: () =>
          import('./features/human-resources/pages/hr-directory/hr-directory').then(
            (m) => m.HrDirectory,
          ),
      },
      {
        path: 'crm',
        canActivate: [roleGuard],
        data: { titleKey: 'nav.crm', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.Sales] },
        loadComponent: () => import('./features/crm/pages/customer-directory/customer-directory').then((m) => m.CustomerDirectory),
      },
      {
        path: 'crm/sales',
        canActivate: [roleGuard],
        data: { titleKey: 'sales.title', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.Sales] },
        loadComponent: () => import('./features/crm/pages/sales-workspace/sales-workspace').then((m) => m.SalesWorkspace),
      },
      {
        path: 'finance',
        canActivate: [roleGuard],
        data: { titleKey: 'nav.finance', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.Accountant] },
        loadComponent: () => import('./features/finance/pages/finance-workspace/finance-workspace').then((m) => m.FinanceWorkspace),
      },
      {
        path: 'procurement',
        canActivate: [roleGuard],
        data: { titleKey: 'nav.procurement', roles: [NAMAA_ROLES.Administrator, NAMAA_ROLES.Procurement] },
        loadComponent: () => import('./features/procurement/pages/procurement-workspace/procurement-workspace').then((m) => m.ProcurementWorkspace),
      },
      {
        path: 'notifications',
        canActivate: [authGuard],
        data: { titleKey: 'notifications.centerTitle' },
        loadComponent: () => import('./features/notifications/pages/notification-center/notification-center').then((m) => m.NotificationCenter),
      },
      {
        path: 'audit-logs',
        canActivate: [roleGuard],
        data: { titleKey: 'audit.title', roles: [NAMAA_ROLES.Administrator] },
        loadComponent: () => import('./features/administration/pages/audit-log/audit-log').then((m) => m.AuditLog),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
