import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { Menu } from '../../components/menu/menu';
import { AgendaDia } from './components/agenda-dia/agenda-dia';
import { AgendaSemana } from './components/agenda-semana/agenda-semana';
import { AgendaMes } from './components/agenda-mes/agenda-mes';
import { ModalCalendario } from './components/modal-calendario/modal-calendario';
import { ModalAgendamento } from './components/modal-agendamento/modal-agendamento';
import { ModalEditarAgendamento } from './components/modal-editar-agendamento/modal-editar-agendamento';
import { ModalExclusao } from '../../components/modal-exclusao/modal-exclusao';
import { AgendaResponseDTO } from '../../models/agenda/agenda-response.dto';
import { AgendaService } from '../../services/agenda/agenda.service';
import { AgendaDTO } from '../../models/agenda/agenda.dto';

@Component({
  selector: 'app-agenda',
  imports: [
    CommonModule,
    MatIconModule,
    Menu,
    AgendaDia,
    AgendaSemana,
    AgendaMes,
    ModalCalendario,
    ModalAgendamento,
    ModalEditarAgendamento,
    ModalExclusao
  ],
  templateUrl: './agenda.html',
  styleUrl: './agenda.css'
})
export class Agenda implements OnInit {

  dataAtual = new Date();
  calendarioAberto = false;
  modalAgendamentoAberto = false;
  modalEditarAberto = false;
  modalExcluirAberto = false;

  tipoVisualizacao: 'dia' | 'semana' | 'mes' = 'semana';

  agendamentoSelecionado: AgendaResponseDTO | null = null;
  agendamentos: AgendaResponseDTO[] = []

  // agendamentos: Agendamento[] = [
  //   {
  //     id: 1,
  //     titulo: 'Corte de cabelo',
  //     cliente: 'Maria Silva',
  //     data: new Date(2026, 8, 29),
  //     inicio: '08:00',
  //     fim: '09:00',
  //     tipo: 'Corte',
  //     descricao: 'Cliente prefere corte curto.'
  //   },
  //   {
  //     id: 2,
  //     titulo: 'Limpeza de pele',
  //     cliente: 'Juliana Costa',
  //     data: new Date(2026, 8, 29),
  //     inicio: '10:00',
  //     fim: '11:00',
  //     tipo: 'Estética',
  //     descricao: ''
  //   }
  // ];

  constructor(private agendaService: AgendaService) {}

  ngOnInit(): void {
      this.listarAgendamentos();
  }

  listarAgendamentos(): void {
    this.agendaService.listar().subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos recebidos: ', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        console.error('Erro ao buscar agendamentos:', erro);
      }
    })
  }

  buscarPorId(id: number): void {
    this.agendaService.buscarPorId(id).subscribe({
      next: (agendamento) => {
        console.log('Agendamento encontrado:', agendamento);
        this.agendamentoSelecionado = agendamento;
      },
      error: (erro) => {
        console.error('Erro ao buscar agendamento:', erro);
      }
    });
  }

  buscarPorCliente(idCliente: number): void {
    this.agendaService.buscarPorCliente(idCliente).subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos do cliente:', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        console.error('Erro ao buscar agendamentos do cliente:', erro);
      }
    });
  }

  buscarPorServico(idServico: number): void {
    this.agendaService.buscarPorServico(idServico).subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos do serviço:', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        console.error('Erro ao buscar agendamentos do serviço:', erro);
      }
    });
  }

  buscarPorData(data: string): void {
    this.agendaService.buscarPorData(data).subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos da data:', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        console.error('Erro ao buscar agendamentos por data:', erro);
      }
    });
  }

   buscarPorPeriodo(dataInicio: string, dataFim: string): void {
    this.agendaService.buscarPorPeriodo(dataInicio, dataFim).subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos do período:', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        console.error('Erro ao buscar agendamentos por período:', erro);
      }
    });
  }

  adicionarAgendamento(agendamento: AgendaDTO): void {
    this.agendaService.cadastrar(agendamento).subscribe({
      next: (novoAgendamento) => {
        console.log('Agendamento cadastrado:', novoAgendamento);

        this.fecharModalAgendamento();
        this.listarAgendamentos();
      },
      error: (erro) => {
        console.error('Erro ao cadastrar agendamento:', erro);
      }
    });
  }

   editarAgendamento(agendamento: AgendaDTO): void {
    if (!this.agendamentoSelecionado?.idAgendamento) {
      console.error('Agendamento não selecionado para edição.');
      return;
    }

    this.agendaService
      .atualizar(
        this.agendamentoSelecionado.idAgendamento,
        agendamento
      )
      .subscribe({
        next: (agendamentoAtualizado) => {
          console.log('Agendamento atualizado:', agendamentoAtualizado);

          this.fecharModalEdicao();
          this.listarAgendamentos();
        },
        error: (erro) => {
          console.error('Erro ao atualizar agendamento:', erro);
        }
      });
  }

  excluirAgendamento(agendamento: AgendaResponseDTO): void {
    console.log('Agendamento a excluir:', agendamento);

    this.agendaService.excluir(agendamento.idAgendamento).subscribe({
      next: () => {
        console.log('Agendamento excluído com sucesso.');

        this.fecharModalExclusao();
        this.listarAgendamentos();
      },
      error: (erro) => {
        console.error('Erro ao excluir agendamento:', erro);
      }
    });
  }

  get tituloPeriodo(): string {
    if (this.tipoVisualizacao === 'dia') {
      return this.formatarData(this.dataAtual);
    }

    if (this.tipoVisualizacao === 'mes') {
      return this.formatarMes(this.dataAtual);
    }

    const inicioSemana = this.inicioDaSemana(this.dataAtual);
    const fimSemana = this.fimDaSemana(this.dataAtual);

    return `${inicioSemana.getDate()}-${fimSemana.getDate()} de ${this.nomeMes(fimSemana)} de ${fimSemana.getFullYear()}`;
  }

  abrirCalendario() {
    this.calendarioAberto = !this.calendarioAberto;
  }

  fecharCalendario() {
    this.calendarioAberto = false;
  }

  selecionarData(data: Date) {
    this.dataAtual = new Date(data);
    this.calendarioAberto = false;
  }

  voltarHoje() {
    this.dataAtual = new Date();
    this.calendarioAberto = false;
  }

  dataAnterior() {
    const novaData = new Date(this.dataAtual);

    if (this.tipoVisualizacao === 'dia') {
      novaData.setDate(novaData.getDate() - 1);
    }

    if (this.tipoVisualizacao === 'semana') {
      novaData.setDate(novaData.getDate() - 7);
    }

    if (this.tipoVisualizacao === 'mes') {
      novaData.setMonth(novaData.getMonth() - 1);
    }

    this.dataAtual = novaData;
  }

  proximaData() {
    const novaData = new Date(this.dataAtual);

    if (this.tipoVisualizacao === 'dia') {
      novaData.setDate(novaData.getDate() + 1);
    }

    if (this.tipoVisualizacao === 'semana') {
      novaData.setDate(novaData.getDate() + 7);
    }

    if (this.tipoVisualizacao === 'mes') {
      novaData.setMonth(novaData.getMonth() + 1);
    }

    this.dataAtual = novaData;
  }

  alterarVisualizacao(event: Event) {
    const select = event.target as HTMLSelectElement;

    this.tipoVisualizacao = select.value as 'dia' | 'semana' | 'mes';
  }

  abrirModalAgendamento() {
    this.modalAgendamentoAberto = true;
  }

  fecharModalAgendamento() {
    this.modalAgendamentoAberto = false;
  }

  selecionarAgendamento(agendamento: AgendaResponseDTO): void {
    this.agendamentoSelecionado = agendamento;
    this.modalEditarAberto = true;
  }

  abrirModalEdicao(agendamento: AgendaResponseDTO): void {
    this.agendamentoSelecionado = agendamento;
    this.modalEditarAberto = true;
  }

  fecharModalEdicao(): void {
    this.modalEditarAberto = false;
    this.agendamentoSelecionado = null;
  }

  abrirModalExclusao(agendamento: AgendaResponseDTO): void {
    this.agendamentoSelecionado = agendamento;
    this.modalEditarAberto = false;
    this.modalExcluirAberto = true;
  }

  fecharModalExclusao(): void {
    this.modalExcluirAberto = false;
    this.agendamentoSelecionado = null;
  }

  confirmarExclusao(): void {
    if (!this.agendamentoSelecionado) return;
    this.excluirAgendamento(this.agendamentoSelecionado);
  }

  private inicioDaSemana(data: Date): Date {
    const resultado = new Date(data);
    const dia = resultado.getDay();

    const diferenca = dia === 0 ? -6 : 1 - dia;

    resultado.setDate(resultado.getDate() + diferenca);
    resultado.setHours(0, 0, 0, 0);

    return resultado;
  }

  private fimDaSemana(data: Date): Date {
    const resultado = this.inicioDaSemana(data);

    resultado.setDate(resultado.getDate() + 6);
    resultado.setHours(0, 0, 0, 0);

    return resultado;
  }

  private formatarData(data: Date): string {
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  private formatarMes(data: Date): string {
    return data.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
  }

  private nomeMes(data: Date): string {
    return data.toLocaleDateString('pt-BR', {
      month: 'long'
    });
  }
}