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
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'projects',
        data: { titleKey: 'projectList.title' },
        loadComponent: () =>
          import('./features/projects/pages/project-list/project-list').then((m) => m.ProjectList),
      },
      {
        path: 'hr',
        data: { titleKey: 'nav.hr' },
        loadComponent: () => import('./features/human-resources/pages/hr-directory/hr-directory').then((m) => m.HrDirectory),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
