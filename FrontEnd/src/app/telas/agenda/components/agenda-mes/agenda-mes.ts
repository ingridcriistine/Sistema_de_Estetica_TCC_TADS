import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgendaResponseDTO } from '../../../../models/agenda/agenda-response.dto';

@Component({
  selector: 'app-agenda-mes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agenda-mes.html',
  styleUrl: './agenda-mes.css'
})
export class AgendaMes {

  @Input() data = new Date();
  @Input() agendamentos: AgendaResponseDTO[] = [];

  @Output() agendamentoClick = new EventEmitter<AgendaResponseDTO>();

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

  getAgendamentos(data: Date): AgendaResponseDTO [] {
    return this.agendamentos.filter(agendamento => this.mesmoDia(agendamento.data, data));
  }

  mesmoDia(dataAgendamento: string, dataComparacao: Date): boolean {
    const [ano, mes, dia] = dataAgendamento.split('-').map(Number);

    return ano === dataComparacao.getFullYear() &&
      mes - 1 === dataComparacao.getMonth() &&
      dia === dataComparacao.getDate();
  }

  selecionarAgendamento(agendamento: AgendaResponseDTO ) {
    this.agendamentoClick.emit(agendamento);
  }
}