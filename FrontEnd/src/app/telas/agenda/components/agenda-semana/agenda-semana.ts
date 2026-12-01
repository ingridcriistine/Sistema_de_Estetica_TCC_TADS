import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';

import { CommonModule } from '@angular/common';
import { AgendaResponseDTO } from '../../../../models/agenda/agenda-response.dto';
import { ServicoResponseDTO } from '../../../../models/servico/servico-response.dto';

interface AgendamentoLayout {
  agendamento: AgendaResponseDTO;
  left: number;
  width: number;
  top: number;
  height: number;
}

@Component({
  selector: 'app-agenda-semana',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agenda-semana.html',
  styleUrl: './agenda-semana.css'
})
export class AgendaSemana implements AfterViewInit {

  @Input() data = new Date();
  @Input() agendamentos: AgendaResponseDTO[] = [];
  @Input() servicos: ServicoResponseDTO[] = [];

  @Output() agendamentoClick = new EventEmitter<AgendaResponseDTO>();

  @ViewChild('scrollContainer')
  scrollContainer!: ElementRef<HTMLDivElement>;

  alturaHora = 60;
  horas = Array.from({ length: 24 }, (_, i) => i);
  horaScrollInicial = 7;

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.scrollParaHorarioInicial();
    });
  }

  get diasSemana(): Date[] {
    const inicio = new Date(this.data);
    const dia = inicio.getDay();

    inicio.setDate(inicio.getDate() - dia);
    inicio.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, i) => {
      const data = new Date(inicio);

      data.setDate(inicio.getDate() + i);

      return data;
    });
  }

  get alturaTotal(): number {
    return 24 * this.alturaHora;
  }


  getLayoutsDoDia(dia: Date): AgendamentoLayout[] {
    const agendamentos = this.agendamentos
      .filter(agendamento => this.mesmoDia(agendamento.data, dia))
      .sort((a, b) =>
        this.minutos(a.horaInicio) - this.minutos(b.horaInicio)
      );

    const resultado: AgendamentoLayout[] = [];
    let grupo: AgendaResponseDTO[] = [];
    let maiorFim = -1;

    const processarGrupo = () => {
      if (!grupo.length) return;

      const colunas: number[] = [];
      const itens: { agendamento: AgendaResponseDTO; coluna: number }[] = [];

      for (const agendamento of grupo) {
        const inicio = this.minutos(agendamento.horaInicio);
        let coluna = colunas.findIndex(fim => fim <= inicio);

        if (coluna === -1) {
          coluna = colunas.length;
          colunas.push(0);
        }

        colunas[coluna] = this.minutos(agendamento.horaFim);
        itens.push({ agendamento, coluna });
      }

      for (const item of itens) {
        const inicio = this.minutos(item.agendamento.horaInicio);
        const fim = this.minutos(item.agendamento.horaFim);

        resultado.push({
          agendamento: item.agendamento,
          left: (item.coluna / colunas.length) * 100,
          width: 100 / colunas.length,
          top: (inicio / 60) * this.alturaHora,
          height: Math.max(
            ((fim - inicio) / 60) * this.alturaHora - 4,
            24
          )
        });
      }

      grupo = [];
      maiorFim = -1;
    };

    for (const agendamento of agendamentos) {
      const inicio = this.minutos(agendamento.horaInicio);
      const fim = this.minutos(agendamento.horaFim);

      if (grupo.length && inicio >= maiorFim) {
        processarGrupo();
      }

      grupo.push(agendamento);
      maiorFim = Math.max(maiorFim, fim);
    }

    processarGrupo();

    return resultado;
  }

  private minutos(horario: string): number {
    const [hora, minuto] = horario.split(':').map(Number);
    return hora * 60 + minuto;
  }

  calcularTop(agendamento: AgendaResponseDTO): number {
    const [hora, minuto] = agendamento.horaInicio
      .split(':')
      .map(Number);

    const minutos = hora * 60 + minuto;

    return (minutos / 60) * this.alturaHora;
  }

  calcularAltura(agendamento: AgendaResponseDTO): number {
    const [horaInicio, minutoInicio] = agendamento.horaInicio
      .split(':')
      .map(Number);

    const [horaFim, minutoFim] = agendamento.horaFim
      .split(':')
      .map(Number);

    const inicio = horaInicio * 60 + minutoInicio;
    const fim = horaFim * 60 + minutoFim;

    const duracao = fim - inicio;

    return Math.max(
      (duracao / 60) * this.alturaHora - 4,
      24
    );
  }

  mesmoDia(dataAgendamento: string, dataComparacao: Date): boolean {
    const [ano, mes, dia] = dataAgendamento
      .split('-')
      .map(Number);

    return ano === dataComparacao.getFullYear() &&
      mes - 1 === dataComparacao.getMonth() &&
      dia === dataComparacao.getDate();
  }

  selecionarAgendamento(agendamento: AgendaResponseDTO): void {
    this.agendamentoClick.emit(agendamento);
  }

  scrollParaHorarioInicial(): void {
    if (!this.scrollContainer) {
      return;
    }

    const umaHoraAntes = Math.max(this.horaScrollInicial - 1, 0);

    this.scrollContainer.nativeElement.scrollTop =
      umaHoraAntes * this.alturaHora;
  }

  formatarHora(hora: number): string {
    return `${hora.toString().padStart(2, '0')}:00`;
  }

  isHoje(data: Date): boolean {
    const hoje = new Date();

    return data.getFullYear() === hoje.getFullYear() &&
      data.getMonth() === hoje.getMonth() &&
      data.getDate() === hoje.getDate();
  }

  obterCorServico(idServico: number): string {
    const servico = this.servicos.find(
      servico => servico.idServico === idServico
    );

    return servico?.corCategoria || '#D1D5DB';
  }

  obterCorBorda(idServico: number): string {
    const cor = this.obterCorServico(idServico);

    const hex = cor.replace('#', '');

    const r = Math.max(0, parseInt(hex.substring(0, 2), 16) - 35);
    const g = Math.max(0, parseInt(hex.substring(2, 4), 16) - 35);
    const b = Math.max(0, parseInt(hex.substring(4, 6), 16) - 35);

    return `#${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`;
}
}