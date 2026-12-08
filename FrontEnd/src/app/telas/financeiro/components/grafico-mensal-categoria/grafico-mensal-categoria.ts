import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { Chart, ChartData, ChartOptions, registerables } from 'chart.js';
import { DashboardMensalCategoriaDTO } from '../../../../models/financeiro/dashboard.mensal.categoria.dto';

Chart.register(...registerables);

@Component({
  selector: 'app-grafico-mensal-categoria',
  standalone: true,
  imports: [BaseChartDirective],
  templateUrl: './grafico-mensal-categoria.html',
  styleUrl: './grafico-mensal-categoria.css'
})
export class GraficoMensalCategoriaComponent implements OnChanges {

  @Input() dados: DashboardMensalCategoriaDTO[] = [];

  dadosGrafico: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  semDados = true;

  opcoesGrafico: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
      position: 'top',
      align: 'start'
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const valor = context.parsed.y ?? 0;
            return `${context.dataset.label}: ${this.formatarMoeda(valor)}`;
          }
        }
      }
    },
    scales: {
      x: {
        stacked: true
      },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: {
          callback: (valor) => this.formatarMoeda(Number(valor))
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
    const meses = [...new Set(this.dados.map(item => item.mes))].sort();

    const categorias = [
      ...new Map(
        this.dados.map(item => [
          item.idCategoria,
          {
            idCategoria: item.idCategoria,
            categoria: item.categoria,
            cor: item.cor
          }
        ])
      ).values()
    ].filter(categoria =>
      meses.some(mes => this.buscarFaturamento(mes, categoria.idCategoria) > 0)
    );

    this.semDados = categorias.length === 0;

    if (this.semDados) {
      this.dadosGrafico = { labels: [], datasets: [] };
      return;
    }

    this.dadosGrafico = {
      labels: meses.map(mes => this.formatarMes(mes)),
      datasets: categorias.map(categoria => ({
        label: categoria.categoria,
        data: meses.map(mes =>
          this.buscarFaturamento(mes, categoria.idCategoria)
        ),
        backgroundColor: categoria.cor,
        borderColor: categoria.cor,
        borderWidth: 1
      }))
    };
  }

  private buscarFaturamento(mes: string, idCategoria: number): number {
    return this.dados.find(item =>
      item.mes === mes &&
      item.idCategoria === idCategoria
    )?.faturamento ?? 0;
  }

  private formatarMes(mes: string): string {
    const [ano, numeroMes] = mes.split('-');
    return `${numeroMes}/${ano}`;
  }

  private formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 2
    }).format(valor);
  }
}