import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgendaResponseDTO } from '../../../../models/agenda/agenda-response.dto';
import { ServicoResponseDTO } from '../../../../models/servico/servico-response.dto';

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
  @Input() servicos: ServicoResponseDTO[] = [];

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

  getAgendamentos(data: Date): AgendaResponseDTO[] {
    return this.agendamentos
        .filter(agendamento => {
            return this.mesmoDia(agendamento.data, data);
        })
        .sort((a, b) =>
            a.horaInicio.localeCompare(b.horaInicio)
        );
  }

  mesmoDia(dataAgendamento: string, dataComparacao: Date): boolean {
    const [ano, mes, dia] = dataAgendamento.split('-').map(Number);

    return ano === dataComparacao.getFullYear() &&
      mes - 1 === dataComparacao.getMonth() &&
      dia === dataComparacao.getDate();
  }

  selecionarAgendamento(agendamento: AgendaResponseDTO) {
    this.agendamentoClick.emit(agendamento);
  }

  obterCorServico(idServico: number): string {
    const servico = this.servicos.find(
      s => s.idServico === idServico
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