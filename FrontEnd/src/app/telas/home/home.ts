import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { Menu } from '../../components/menu/menu';

import { AgendaService } from '../../services/agenda/agenda.service';
import { ServicoService } from '../../services/servico/servico.service';
import { EstoqueService } from '../../services/estoque/estoque.service';

import { AgendaResponseDTO } from '../../models/agenda/agenda-response.dto';
import { ServicoResponseDTO } from '../../models/servico/servico-response.dto';
import { EstoqueResumoResponseDTO } from '../../models/estoque/estoque.response.dto';
import { mostrarErro } from '../../services/notificacao/error-popup.service';
import { avaliarEstoque } from '../../utils/alertas-estoque';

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
  tipo: 'quantidade' | 'vencimento' | 'ambos';
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    Menu,
    MatIconModule
  ],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {

  nomeUsuario = 'Admin';

  dataAtual = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  }).format(new Date());

  agendamentosHoje: AgendamentoHoje[] = [];
  alertasEstoque: AlertaEstoque[] = [];

  private agendamentos: AgendaResponseDTO[] = [];
  private servicos: ServicoResponseDTO[] = [];

  carregandoAgendamentos = false;
  carregandoEstoque = false;

  erroAgendamentos = false;
  erroEstoque = false;

  constructor(
    private agendaService: AgendaService,
    private servicoService: ServicoService,
    private estoqueService: EstoqueService
  ) {}

  ngOnInit(): void {
    this.buscarAgendamentosHoje();
    this.buscarAlertasEstoque();
  }

  get quantidadeAgendamentos(): number {
    return this.agendamentosHoje.length;
  }

  get quantidadeAlertas(): number {
    return this.alertasEstoque.length;
  }

  private obterDataHoje(): string {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }

  // AGENDAMENTOS

  buscarAgendamentosHoje(): void {
    this.carregandoAgendamentos = true;
    this.erroAgendamentos = false;

    this.agendaService.buscarPorData(this.obterDataHoje()).subscribe({
      next: (dados) => {
        this.agendamentos = dados;

        this.servicoService.listar().subscribe({
          next: (servicos) => {
            this.servicos = servicos;
            this.atualizarAgendamentosHome();
            this.carregandoAgendamentos = false;
          },
          error: (erro) => {
            mostrarErro('Erro ao buscar serviços:', erro);

            this.atualizarAgendamentosHome();
            this.erroAgendamentos = true;
            this.carregandoAgendamentos = false;
          }
        });
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar agendamentos de hoje:', erro);

        this.erroAgendamentos = true;
        this.carregandoAgendamentos = false;
      }
    });
  }

  private atualizarAgendamentosHome(): void {
    this.agendamentosHoje = this.agendamentos
      .map(agendamento => {

        const servico = this.servicos.find(
          item => item.idServico === agendamento.idServico
        );

        return {
          id: agendamento.idAgendamento,
          horario: agendamento.horaInicio?.slice(0, 5) ?? '',
          cliente: agendamento.cliente,
          servico: agendamento.servico,
          categoria: {
            nome: servico?.categoria || 'Sem categoria',
            cor: servico?.corCategoria || '#D1D5DB'
          }
        };
      })
      .sort((a, b) => a.horario.localeCompare(b.horario));
  }

  // ESTOQUE

  buscarAlertasEstoque(): void {
    this.carregandoEstoque = true;
    this.erroEstoque = false;

    this.estoqueService.listarResumo().subscribe({
      next: (dados) => {
        this.alertasEstoque = this.gerarAlertasEstoque(dados);
        this.carregandoEstoque = false;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar alertas de estoque:', erro);

        this.erroEstoque = true;
        this.carregandoEstoque = false;
      }
    });
  }

  private gerarAlertasEstoque(
    produtos: EstoqueResumoResponseDTO[]
  ): AlertaEstoque[] {

    const alertas: AlertaEstoque[] = [];

    produtos.forEach(produto => {

      const status = avaliarEstoque(produto);

      // Ignora produtos sem alertas
      if (!status.temAlerta) {
        return;
      }

      const mensagens: string[] = [];

      if (status.estoqueBaixo) {
        mensagens.push(
          `Restam ${produto.quantidadeTotal} unidades (mínimo: ${produto.estoqueMin})`
        );
      }

      if (status.statusValidade === 'vencido') {
        mensagens.push(`Produto vencido em ${status.dataValidadeFormatada}`);
      } else if (status.statusValidade === 'proximo') {
        mensagens.push(`Vence em ${status.dataValidadeFormatada}`);
      }

      let tipo: AlertaEstoque['tipo'] = 'quantidade';

      if (status.estoqueBaixo && status.statusValidade !== 'ok') {
        tipo = 'ambos';
      } else if (status.statusValidade !== 'ok') {
        tipo = 'vencimento';
      }

      alertas.push({
        id: produto.idProduto,
        produto: produto.produto,
        mensagem: mensagens.join(' • '),
        tipo
      });
    });

    return alertas;
  }
}