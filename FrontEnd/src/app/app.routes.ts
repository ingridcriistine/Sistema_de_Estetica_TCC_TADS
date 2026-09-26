import { Routes } from '@angular/router';
import { Home } from './telas/home/home';
import { Agenda } from './telas/agenda/agenda';

export const routes: Routes = [
    {
        path: '',
        component: Home,
    },
    {
        path: '/agenda',
        component: Agenda,
    },
];
