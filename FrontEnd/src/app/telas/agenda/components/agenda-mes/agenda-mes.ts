import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Agendamento } from '../../models/agendamento';

@Component({
  selector: 'app-agenda-mes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agenda-mes.html',
  styleUrl: './agenda-mes.css'
})
export class AgendaMes {

  @Input() data = new Date();
  @Input() agendamentos: Agendamento[] = [];

  @Output() agendamentoClick = new EventEmitter<Agendamento>();

  get diasCalendario(): (Date | null)[] {
    const primeiroDia = new Date(this.data.getFullYear(), this.data.getMonth(), 1);
    const ultimoDia = new Date(this.data.getFullYear(), this.data.getMonth() + 1, 0);

    const dias: (Date | null)[] = [];

    for (let i = 0; i < primeiroDia.getDay(); i++) {
      dias.push(null);
    }

    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
      dias.push(new Date(this.data.getFullYear(), this.data.getMonth(), dia));
    }

    while (dias.length % 7 !== 0) {
      dias.push(null);
    }

    return dias;
  }

  getAgendamentos(data: Date): Agendamento[] {
    return this.agendamentos.filter(agendamento => this.mesmoDia(agendamento.data, data));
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