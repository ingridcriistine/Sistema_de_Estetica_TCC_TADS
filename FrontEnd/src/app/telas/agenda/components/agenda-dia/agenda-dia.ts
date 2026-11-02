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
  selector: 'app-agenda-dia',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './agenda-dia.html',
  styleUrl: './agenda-dia.css'
})
export class AgendaDia implements AfterViewInit {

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
    setTimeout(() => this.scrollParaHorarioInicial());
  }

  get alturaTotal(): number {
    return 24 * this.alturaHora;
  }

  get agendamentosDoDia(): AgendaResponseDTO[] {
    return this.agendamentos.filter(agendamento =>
      this.mesmoDia(agendamento.data, this.data)
    );
  }

  get layoutsDoDia(): AgendamentoLayout[] {
    const agendamentos = [...this.agendamentosDoDia].sort(
      (a, b) => this.minutos(a.horaInicio) - this.minutos(b.horaInicio)
    );

    const resultado: AgendamentoLayout[] = [];
    let grupo: AgendaResponseDTO[] = [];
    let maiorFim = -1;

    const processarGrupo = () => {
      if (!grupo.length) return;

      const colunas: number[] = [];
      const layoutsGrupo: {
        agendamento: AgendaResponseDTO;
        coluna: number;
      }[] = [];

      for (const agendamento of grupo) {
        const inicio = this.minutos(agendamento.horaInicio);

        let coluna = colunas.findIndex(fim => fim <= inicio);

        if (coluna === -1) {
          coluna = colunas.length;
          colunas.push(0);
        }

        colunas[coluna] = this.minutos(agendamento.horaFim);

        layoutsGrupo.push({ agendamento, coluna });
      }

      const totalColunas = colunas.length;

      for (const item of layoutsGrupo) {
        const inicio = this.minutos(item.agendamento.horaInicio);
        const fim = this.minutos(item.agendamento.horaFim);

        resultado.push({
          agendamento: item.agendamento,
          left: (item.coluna / totalColunas) * 100,
          width: 100 / totalColunas,
          top: (inicio / 60) * this.alturaHora + 2,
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

  mesmoDia(dataAgendamento: string, dataComparacao: Date): boolean {
    const [ano, mes, dia] = dataAgendamento.split('-').map(Number);

    return ano === dataComparacao.getFullYear() &&
      mes - 1 === dataComparacao.getMonth() &&
      dia === dataComparacao.getDate();
  }

  private minutos(horario: string): number {
    const [hora, minuto] = horario.split(':').map(Number);
    return hora * 60 + minuto;
  }

  selecionarAgendamento(agendamento: AgendaResponseDTO): void {
    this.agendamentoClick.emit(agendamento);
  }

  scrollParaHorarioInicial(): void {
    if (!this.scrollContainer) return;

    this.scrollContainer.nativeElement.scrollTop =
      Math.max(this.horaScrollInicial - 1, 0) * this.alturaHora;
  }

  formatarHora(hora: number): string {
    return `${hora.toString().padStart(2, '0')}:00`;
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
