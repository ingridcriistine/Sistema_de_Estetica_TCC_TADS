import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Agendamento } from '../../models/agendamento';

@Component({
  selector: 'app-agenda-dia',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './agenda-dia.html',
  styleUrl: './agenda-dia.css'
})
export class AgendaDia {

  @Input() data = new Date();
  @Input() agendamentos: Agendamento[] = [];

  @Output() agendamentoClick = new EventEmitter<Agendamento>();

  horas = Array.from({ length: 13 }, (_, i) => i + 8);

  get agendamentosDoDia(): Agendamento[] {
    return this.agendamentos.filter(agendamento => this.mesmoDia(agendamento.data, this.data));
  }

  mesmoDia(data1: Date, data2: Date): boolean {
    return data1.getFullYear() === data2.getFullYear() &&
      data1.getMonth() === data2.getMonth() &&
      data1.getDate() === data2.getDate();
  }

  buscarAgendamento(hora: number): Agendamento | undefined {
    return this.agendamentosDoDia.find(agendamento => {
      return parseInt(agendamento.inicio.split(':')[0]) === hora;
    });
  }

  selecionarAgendamento(agendamento: Agendamento) {
    this.agendamentoClick.emit(agendamento);
  }
}