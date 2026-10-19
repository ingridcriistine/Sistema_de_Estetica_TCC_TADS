import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Menu } from '../../components/menu/menu';

interface AgendamentoHoje {
  id: number;
  horario: string;
  cliente: string;
  servico: string;
  categoria: {
    nome: string;
    cor: string;
  };
}

interface AlertaEstoque {
  id: number;
  produto: string;
  mensagem: string;
  tipo: 'quantidade' | 'vencimento';
}

@Component({
  selector: 'app-home',
  imports: [Menu, MatIconModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

  nomeUsuario = 'Cristina';

  dataAtual = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  }).format(new Date());

  agendamentosHoje: AgendamentoHoje[] = [
    {
      id: 1,
      horario: '09:00',
      cliente: 'Ana Paula',
      servico: 'Massagem',
      categoria: {
        nome: 'Massoterapia',
        cor: '#7FE6E1'
      }
    },
    {
      id: 2,
      horario: '10:30',
      cliente: 'Beatriz',
      servico: 'Botox',
      categoria: {
        nome: 'Botox',
        cor: '#F5AAE1'
      }
    },
    {
      id: 3,
      horario: '16:40',
      cliente: 'Letícia Siqueira',
      servico: 'Limpeza de pele',
      categoria: {
        nome: 'Pele',
        cor: '#B8C7E6'
      }
    }
  ];

  alertasEstoque: AlertaEstoque[] = [
    {
      id: 1,
      produto: 'Óleo de massagem',
      mensagem: 'restam 2 unidades',
      tipo: 'quantidade'
    },
    {
      id: 2,
      produto: 'Cera depilatória',
      mensagem: 'perto da data de vencimento',
      tipo: 'vencimento'
    },
    {
      id: 3,
      produto: 'Toalhas descartáveis',
      mensagem: 'restam 8 unidades',
      tipo: 'quantidade'
    }
  ];

  get quantidadeAgendamentos(): number {
    return this.agendamentosHoje.length;
  }

  get quantidadeAlertas(): number {
    return this.alertasEstoque.length;
  }
}