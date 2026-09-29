import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Menu } from '../../components/menu/menu';

export interface Agendamento {
  id: number;
  data: Date;
  inicio: string;
  fim: string;
  cliente: string;
  servico: string;
  cor?: string;
}

@Component({
  selector: 'app-agenda',
  imports: [MatIconModule, Menu],
  templateUrl: './agenda.html',
  styleUrl: './agenda.css',
})
export class Agenda {
  horaInicio = 6;
  horaFim = 22;
  alturaHora = 60;

  diasSemana = [
    'Domingo',
    'Segunda',
    'Terça',
    'Quarta',
    'Quinta',
    'Sexta',
    'Sábado'
  ];

  meses = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro'
  ];

  dataAtual = new Date();
  semanaAtual: Date[] = [];
  horarios: string[] = [];

  agendamentos: Agendamento[] = [

    {
      id: 1,
      data: new Date(2026, 4, 24),
      inicio: '08:00',
      fim: '08:30',
      cliente: 'Maria da Silva',
      servico: 'Massagem',
      cor: 'bg-[#91ddd4]'
    },

    {
      id: 2,
      data: new Date(2026, 4, 24),
      inicio: '10:00',
      fim: '11:00',
      cliente: 'Júlia Rafaela',
      servico: 'Botox',
      cor: 'bg-[#efaddc]'
    },

    {
      id: 3,
      data: new Date(2026, 4, 26),
      inicio: '14:00',
      fim: '15:00',
      cliente: 'Ana Paula',
      servico: 'Limpeza de pele',
      cor: 'bg-[#c1c2f1]'
    },

    {
      id: 4,
      data: new Date(2026, 4, 27),
      inicio: '09:30',
      fim: '10:30',
      cliente: 'Carolina',
      servico: 'Massagem',
      cor: 'bg-[#91ddd4]'
    }
  ];

  ngOnInit() {
    this.gerarHorarios();
    this.gerarSemana();
  }

  gerarHorarios() {
    this.horarios = [];

    for (let hora = this.horaInicio; hora <= this.horaFim; hora++) {
      this.horarios.push(
        `${hora.toString().padStart(2, '0')}:00`
      );
    }
  }

  gerarSemana() {
    const data = new Date(this.dataAtual);
    const diaSemana = data.getDay();

    data.setDate(
      data.getDate() - diaSemana
    );

    this.semanaAtual = [];

    for (let i = 0; i < 7; i++) {
      const dia = new Date(data);

      dia.setDate(
        data.getDate() + i
      );

      this.semanaAtual.push(dia);
    }
  }

  semanaAnterior() {
    const novaData = new Date(this.dataAtual);
    novaData.setDate(novaData.getDate() - 7);

    this.dataAtual = novaData;
    this.gerarSemana();
  }

  proximaSemana() {
    const novaData = new Date(this.dataAtual);
    novaData.setDate(novaData.getDate() + 7);

    this.dataAtual = novaData;
    this.gerarSemana();
  }

  irParaHoje() {
    this.dataAtual = new Date();
    this.gerarSemana();
  }

  getNomeDia(data: Date): string {
    return this.diasSemana[data.getDay()];
  }

  getPeriodoSemana(): string {

    if (this.semanaAtual.length === 0) {
      return '';
    }

    const inicio = this.semanaAtual[0];
    const fim = this.semanaAtual[this.semanaAtual.length - 1];

    // meses iguais
    if (inicio.getMonth() === fim.getMonth() && inicio.getFullYear() === fim.getFullYear()) {
      return `${inicio.getDate()}–${fim.getDate()} de ${this.meses[inicio.getMonth()]} de ${inicio.getFullYear()}`;
    }

    // meses diferentes
    if (inicio.getFullYear() === fim.getFullYear()) {
      return `${inicio.getDate()} de ${this.meses[inicio.getMonth()]} – ${fim.getDate()} de ${this.meses[fim.getMonth()]} de ${fim.getFullYear()}`;
    }

    // anos diferentes
    return `${inicio.getDate()} de ${this.meses[inicio.getMonth()]} de ${inicio.getFullYear()} – ${fim.getDate()} de ${this.meses[fim.getMonth()]} de ${fim.getFullYear()}`;
  }

  isHoje(data: Date): boolean {
    const hoje = new Date();

    return (
      data.getDate() === hoje.getDate() &&
      data.getMonth() === hoje.getMonth() &&
      data.getFullYear() === hoje.getFullYear()
    );
  }

  mesmaData(data1: Date, data2: Date): boolean {
    return (
      data1.getDate() === data2.getDate() &&
      data1.getMonth() === data2.getMonth() &&
      data1.getFullYear() === data2.getFullYear()
    );
  }

  getAgendamentosDoDia(dia: Date): Agendamento[] {
    return this.agendamentos.filter(
      agendamento =>
        this.mesmaData(agendamento.data, dia)
    );
  }

  converterMinutos(horario: string): number {
    const [hora, minuto] = horario.split(':').map(Number);
    return (hora * 60 + minuto);
  }

  getTop(agendamento: Agendamento): number {
    const inicio = this.converterMinutos(agendamento.inicio);
    const inicioAgenda = this.horaInicio * 60;

    return ((inicio - inicioAgenda));
  }

  getHeight(agendamento: Agendamento): number {
    const inicio = this.converterMinutos(agendamento.inicio);
    const fim = this.converterMinutos(agendamento.fim);

    return (fim - inicio);
  }

  novoAgendamento() {
    console.log('Abrir modal de novo agendamento');
  }

  abrirAgendamento(agendamento: Agendamento) {
    console.log('Agendamento selecionado:', agendamento);
  }

  selecionarHorario(dia: Date, horario: string) {
    console.log('Novo agendamento:', dia, horario);
  }

}
