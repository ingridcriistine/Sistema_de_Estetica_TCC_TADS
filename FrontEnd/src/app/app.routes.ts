import { Routes } from '@angular/router';
import { Home } from './telas/home/home';
import { Agenda } from './telas/agenda/agenda';
import { Tipo } from './telas/tipo/tipo';
import { Clientes } from './telas/clientes/clientes';
import { Servicos } from './telas/servicos/servicos';
import { Produtos } from './telas/produtos/produtos';
import { Estoque } from './telas/estoque/estoque';

export const routes: Routes = [
    {
        path: '',
        component: Home,
    },
    {
        path: 'agenda',
        component: Agenda,
    },
    {
        path: 'clientes',
        component: Clientes,
    },
    {
        path: 'servicos',
        component: Servicos,
    },
    {
        path: 'produtos',
        component: Produtos,
    },
    {
        path: 'estoque',
        component: Estoque,
    },
    {
        path: 'tipos',
        component: Tipo,
    }
];
