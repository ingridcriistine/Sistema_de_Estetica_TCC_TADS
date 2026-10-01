import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { Menu } from '../../components/menu/menu';
import { AgendaDia } from './components/agenda-dia/agenda-dia';
import { AgendaSemana } from './components/agenda-semana/agenda-semana';
import { AgendaMes } from './components/agenda-mes/agenda-mes';
import { ModalCalendario } from './components/modal-calendario/modal-calendario';
import { ModalAgendamento } from './components/modal-agendamento/modal-agendamento';
import { Agendamento } from './models/agendamento';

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
    ModalAgendamento
  ],
  templateUrl: './agenda.html',
  styleUrl: './agenda.css'
})
export class Agenda {

  dataAtual = new Date();

  calendarioAberto = false;

  modalAgendamentoAberto = false;

  tipoVisualizacao: 'dia' | 'semana' | 'mes' = 'semana';

  agendamentos: Agendamento[] = [
    {
      id: 1,
      titulo: 'Corte de cabelo',
      cliente: 'Maria Silva',
      profissional: 'Ana Souza',
      data: new Date(2026, 8, 29),
      inicio: '08:00',
      fim: '09:00',
      tipo: 'Corte',
      observacao: 'Cliente prefere corte curto.'
    },
    {
      id: 2,
      titulo: 'Limpeza de pele',
      cliente: 'Juliana Costa',
      profissional: 'Carla Oliveira',
      data: new Date(2026, 8, 29),
      inicio: '10:00',
      fim: '11:00',
      tipo: 'Estética',
      observacao: ''
    }
  ];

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

  salvarAgendamento(agendamento: Agendamento) {
    console.log('Novo agendamento:', agendamento);

    agendamento.id = this.agendamentos.length + 1;

    this.agendamentos.push(agendamento);

    this.modalAgendamentoAberto = false;
  }

  selecionarAgendamento(agendamento: Agendamento) {
    console.log('Agendamento selecionado:', agendamento);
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