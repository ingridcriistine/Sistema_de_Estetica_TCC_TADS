import { Routes } from '@angular/router';
import { Home } from './telas/home/home';
import { Categoria } from './telas/categoria/categoria';

export const routes: Routes = [
    {
        path: '',
        component: Home,
    },
    {
        path: 'categorias',
        component: Categoria,
    },
];
