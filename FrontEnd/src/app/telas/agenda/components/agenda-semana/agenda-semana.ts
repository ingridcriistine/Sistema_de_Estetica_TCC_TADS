import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { AgendaResponseDTO } from '../../../../models/agenda/agenda-response.dto';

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

  getAgendamentosDoDia(dia: Date): AgendaResponseDTO[] {
    return this.agendamentos.filter(agendamento =>
      this.mesmoDia(agendamento.data, dia)
    );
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
}