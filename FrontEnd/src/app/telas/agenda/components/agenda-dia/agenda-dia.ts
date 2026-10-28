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
import { MatIconModule } from '@angular/material/icon';
import { AgendaResponseDTO } from '../../../../models/agenda/agenda-response.dto';

@Component({
  selector: 'app-agenda-dia',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './agenda-dia.html',
  styleUrl: './agenda-dia.css'
})
export class AgendaDia implements AfterViewInit {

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

  get alturaTotal(): number {
    return 24 * this.alturaHora;
  }

  get agendamentosDoDia(): AgendaResponseDTO[] {
    return this.agendamentos.filter(agendamento =>
      this.mesmoDia(agendamento.data, this.data)
    );
  }

  mesmoDia(
    dataAgendamento: string,
    dataComparacao: Date
  ): boolean {

    const [ano, mes, dia] = dataAgendamento
      .split('-')
      .map(Number);

    return ano === dataComparacao.getFullYear() &&
      mes - 1 === dataComparacao.getMonth() &&
      dia === dataComparacao.getDate();
  }

  calcularTop(agendamento: AgendaResponseDTO): number {
    const [hora, minuto] = agendamento.horaInicio
      .split(':')
      .map(Number);

    const minutos = hora * 60 + minuto;

    return (minutos / 60) * this.alturaHora + 2;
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

  selecionarAgendamento(
    agendamento: AgendaResponseDTO
  ): void {
    this.agendamentoClick.emit(agendamento);
  }

  scrollParaHorarioInicial(): void {
    if (!this.scrollContainer) {
      return;
    }

    const umaHoraAntes =
      Math.max(this.horaScrollInicial - 1, 0);

    this.scrollContainer.nativeElement.scrollTop =
      umaHoraAntes * this.alturaHora;
  }

  formatarHora(hora: number): string {
    return `${hora.toString().padStart(2, '0')}:00`;
  }
}