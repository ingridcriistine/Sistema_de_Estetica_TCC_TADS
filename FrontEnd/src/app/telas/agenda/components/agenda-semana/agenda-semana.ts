import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Agendamento } from '../../models/agendamento';

@Component({
  selector: 'app-agenda-semana',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agenda-semana.html',
  styleUrl: './agenda-semana.css'
})
export class AgendaSemana {

  @Input() data = new Date();
  @Input() agendamentos: Agendamento[] = [];

  @Output() agendamentoClick = new EventEmitter<Agendamento>();

  horas = Array.from({ length: 13 }, (_, i) => i + 8);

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

  getAgendamento(dia: Date, hora: number): Agendamento | undefined {
    return this.agendamentos.find(agendamento => {
      return this.mesmoDia(agendamento.data, dia) &&
        parseInt(agendamento.inicio.split(':')[0]) === hora;
    });
  }

  mesmoDia(data1: Date, data2: Date): boolean {
    return data1.getFullYear() === data2.getFullYear() &&
      data1.getMonth() === data2.getMonth() &&
      data1.getDate() === data2.getDate();
  }

  selecionarAgendamento(agendamento: Agendamento) {
    this.agendamentoClick.emit(agendamento);
  }
}