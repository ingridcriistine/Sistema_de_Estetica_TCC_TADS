import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartData, ChartOptions, registerables } from 'chart.js';
import { DashboardServicoDTO } from '../../../../models/financeiro/dashboard.servico.dto';
import { BaseChartDirective } from 'ng2-charts';

Chart.register(...registerables);

@Component({
  selector: 'app-grafico-servicos',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './grafico-servicos.html',
  styleUrl: './grafico-servicos.css'
})
export class GraficoServicosComponent implements OnChanges {

  @Input() dados: DashboardServicoDTO[] = [];

  dadosGrafico: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  opcoesGrafico: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const valor = context.parsed.y ?? 0;
            return `Faturamento: ${this.formatarMoeda(valor)}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (valor) => this.formatarMoeda(Number(valor))
        }
      },
      x: {
        ticks: {
          autoSkip: false
        }
      }
    }
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dados']) {
      this.atualizarGrafico();
    }
  }

  private atualizarGrafico(): void {
    this.dadosGrafico = {
      labels: this.dados.map(item => item.servico),
      datasets: [
        {
          label: 'Faturamento',
          data: this.dados.map(item => item.faturamento),
          backgroundColor: this.dados.map(item => item.cor || '#8B8BA7'),
          borderColor: this.dados.map(item => item.cor || '#8B8BA7'),
          borderWidth: 1,
          borderRadius: 5
        }
      ]
    };
  }

  private formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 2
    }).format(valor);
  }
}