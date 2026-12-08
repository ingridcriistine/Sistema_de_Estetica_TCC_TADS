import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartData, ChartOptions, registerables } from 'chart.js';
import { DashboardServicoDTO } from '../../../../models/financeiro/dashboard.servico.dto';
import { BaseChartDirective } from 'ng2-charts';

Chart.register(...registerables);

const LIMITE_SERVICOS = 10;
const ALTURA_POR_BARRA = 36;
const ALTURA_BASE = 90;
const ALTURA_MINIMA = 220;
const COR_OUTROS = '#B7B7C9';

interface ItemGrafico {
  servico: string;
  faturamento: number;
  cor: string;
}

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

  alturaGrafico = ALTURA_MINIMA;
  quantidadeOculta = 0;
  semDados = true;

  opcoesGrafico: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const valor = context.parsed.x ?? 0;
            return `Faturamento: ${this.formatarMoeda(valor)}`;
          }
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          callback: (valor) => this.formatarMoeda(Number(valor))
        }
      },
      y: {
        grid: {
          display: false
        },
        ticks: {
          autoSkip: false,
          callback: (valor) => {
            const texto = String(valor);
            return texto.length > 26 ? `${texto.slice(0, 23)}...` : texto;
          }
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
    const comFaturamento = this.dados
      .filter(item => item.faturamento > 0)
      .sort((a, b) => b.faturamento - a.faturamento);

    this.semDados = comFaturamento.length === 0;

    if (this.semDados) {
      this.dadosGrafico = { labels: [], datasets: [] };
      this.quantidadeOculta = 0;
      this.alturaGrafico = ALTURA_MINIMA;
      return;
    }

    const principais = comFaturamento.slice(0, LIMITE_SERVICOS);
    const restantes = comFaturamento.slice(LIMITE_SERVICOS);

    const itens: ItemGrafico[] = principais.map(item => ({
      servico: item.servico,
      faturamento: item.faturamento,
      cor: item.cor || '#8B8BA7'
    }));

    this.quantidadeOculta = restantes.length;

    if (restantes.length > 0) {
      itens.push({
        servico: `Outros (${restantes.length} ${restantes.length === 1 ? 'serviço' : 'serviços'})`,
        faturamento: restantes.reduce(
          (total, item) => total + item.faturamento,
          0
        ),
        cor: COR_OUTROS
      });
    }

    this.alturaGrafico = Math.max(
      ALTURA_MINIMA,
      itens.length * ALTURA_POR_BARRA + ALTURA_BASE
    );

    this.dadosGrafico = {
      labels: itens.map(item => item.servico),
      datasets: [
        {
          label: 'Faturamento',
          data: itens.map(item => item.faturamento),
          backgroundColor: itens.map(item => item.cor),
          borderColor: itens.map(item => item.cor),
          borderWidth: 1,
          borderRadius: 5,
          maxBarThickness: 32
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
