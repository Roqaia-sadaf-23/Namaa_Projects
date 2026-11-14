import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        data: { titleKey: 'nav.dashboard' },
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'projects',
        data: { titleKey: 'nav.projects' },
        loadComponent: () =>
          import('./features/projects/pages/project-list/project-list').then((m) => m.ProjectList),
      },
      {
        path: 'crm',
        data: { titleKey: 'nav.crm' },
        loadComponent: () =>
          import('./features/crm-sales/pages/crm-sales-placeholder/crm-sales-placeholder').then(
            (m) => m.CrmSalesPlaceholder,
          ),
      },
      {
        path: 'finance',
        data: { titleKey: 'nav.finance' },
        loadComponent: () =>
          import('./features/finance-accounting/pages/finance-accounting-placeholder/finance-accounting-placeholder').then(
            (m) => m.FinanceAccountingPlaceholder,
          ),
      },
      {
        path: 'hr',
        data: { titleKey: 'nav.hr' },
        loadComponent: () =>
          import('./features/human-resources/pages/human-resources-placeholder/human-resources-placeholder').then(
            (m) => m.HumanResourcesPlaceholder,
          ),
      },
      {
        path: 'procurement',
        data: { titleKey: 'nav.procurement' },
        loadComponent: () =>
          import('./features/procurement-administration/pages/procurement-administration-placeholder/procurement-administration-placeholder').then(
            (m) => m.ProcurementAdministrationPlaceholder,
          ),
      },
    ],
  },
];
