import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'ficha' },
  {
    path: 'ficha',
    loadComponent: () =>
      import('./pages/ficha-form/ficha-form.component').then(m => m.FichaFormComponent),
  },
  {
    path: 'fichas',
    loadComponent: () =>
      import('./pages/fichas-list/fichas-list.component').then(m => m.FichasListComponent),
  },
  {
    path: 'regras',
    loadComponent: () =>
      import('./pages/regras/regras.component').then(m => m.RegrasComponent),
  },
];
