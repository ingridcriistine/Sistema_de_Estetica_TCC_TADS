import { Routes } from '@angular/router';
import { Home } from './telas/home/home';
import { Categoria } from './telas/categoria/categoria';
import { Tipo } from './telas/tipo/tipo';
import { Cliente } from './telas/cliente/cliente';

export const routes: Routes = [
    {
        path: '',
        component: Home,
    },
    {
        path: 'categorias',
        component: Categoria,
    },
    {
        path: 'tipos',
        component: Tipo,
    },
    {
        path: 'clientes',
        component: Cliente,
    },
];
