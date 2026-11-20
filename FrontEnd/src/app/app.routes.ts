import { Routes } from '@angular/router';
import { Home } from './telas/home/home';
import { Agenda } from './telas/agenda/agenda';
import { Cliente } from './telas/cliente/cliente';
import { Servicos } from './telas/servicos/servicos';
import { Produtos } from './telas/produtos/produtos';
import { Estoque } from './telas/estoque/estoque';
import { HistoricoAgendamento } from './telas/agenda/historico-agendamento/historico-agendamento';
import { Financeiro } from './telas/financeiro/financeiro';
import { Login } from './telas/login/login';

import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        component: Login,
        pathMatch: 'full'
    },
    {
        path: '',
        canActivate: [authGuard],
        children: [

            {
                path: 'home',
                component: Home
            },
            {
                path: 'agenda',
                children: [
                    {
                        path: '',
                        component: Agenda
                    },
                    {
                        path: 'historico',
                        component: HistoricoAgendamento
                    }
                ]
            },
            {
                path: 'clientes',
                component: Cliente
            },
            {
                path: 'servicos',
                component: Servicos
            },
            {
                path: 'produtos',
                component: Produtos
            },
            {
                path: 'estoque',
                component: Estoque
            },
            {
                path: 'financeiro',
                component: Financeiro
            }
        ]
    },

    // Qualquer endereço desconhecido volta para o login
    {
        path: '**',
        redirectTo: ''
    }
];
