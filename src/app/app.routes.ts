import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {  
        path:'catalogo',
        loadComponent: () => import('./features/catalogo/catalogo.component').then(m => m.Catalogo)
    },
    {
        path: 'admin',
        canActivate: [authGuard],
        loadComponent: () => import('./features/admin/admin.component').then(m => m.Admin)
    },
    {       
        path:'login',
        loadComponent: () => import('./features/login/login.component').then(m => m.Login)
    },
    {
        path: '',
        redirectTo: 'catalogo',
        pathMatch: 'full'
    },
    {
        path: '**',
        redirectTo: 'catalogo'
    }
];
