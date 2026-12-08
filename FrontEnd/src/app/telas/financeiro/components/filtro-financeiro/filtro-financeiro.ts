import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardCategoriaDTO } from '../../../../models/financeiro/dashboard.categoria.dto';

export interface FiltroFinanceiro {
  dataInicial: string;
  dataFim: string;
  idCategoria: number | null;
}

@Component({
  selector: 'app-filtro-financeiro',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './filtro-financeiro.html',
  styleUrl: './filtro-financeiro.css'
})
export class FiltroFinanceiroComponent implements OnChanges {

  @Input() categorias: DashboardCategoriaDTO[] = [];
  @Input() idCategoriaSelecionada: number | null = null;

  /** Período atualmente aplicado no dashboard, usado para manter o filtro sincronizado. */
  @Input() dataInicialAtual = '';
  @Input() dataFimAtual = '';

  /** Anos que possuem faturamento registrado. */
  @Input() anosDisponiveis: number[] = [];

  @Output() aplicarFiltros = new EventEmitter<FiltroFinanceiro>();

  mesSelecionado = new Date().getMonth() + 1;
  anoSelecionado = new Date().getFullYear();

  personalizarPeriodo = false;

  dataInicialPersonalizada = '';
  dataFimPersonalizada = '';

  meses = [
    { valor: 1, nome: 'Janeiro' },
    { valor: 2, nome: 'Fevereiro' },
    { valor: 3, nome: 'Março' },
    { valor: 4, nome: 'Abril' },
    { valor: 5, nome: 'Maio' },
    { valor: 6, nome: 'Junho' },
    { valor: 7, nome: 'Julho' },
    { valor: 8, nome: 'Agosto' },
    { valor: 9, nome: 'Setembro' },
    { valor: 10, nome: 'Outubro' },
    { valor: 11, nome: 'Novembro' },
    { valor: 12, nome: 'Dezembro' }
  ];

  anos: number[] = [];

  constructor() {
    this.atualizarAnos();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dataInicialAtual'] || changes['dataFimAtual']) {
      this.sincronizarPeriodo();
    }

    if (changes['anosDisponiveis']) {
      this.atualizarAnos();
    }
  }

  aplicar(): void {
    let dataInicial: string;
    let dataFim: string;

    if (this.personalizarPeriodo) {
      dataInicial = this.dataInicialPersonalizada;
      dataFim = this.dataFimPersonalizada;

      if (!dataInicial || !dataFim || dataInicial > dataFim) {
        return;
      }
    } else {
      dataInicial = this.formatarData(
        new Date(this.anoSelecionado, this.mesSelecionado - 1, 1)
      );

      dataFim = this.formatarData(
        new Date(this.anoSelecionado, this.mesSelecionado, 0)
      );
    }

    this.aplicarFiltros.emit({
      dataInicial,
      dataFim,
      idCategoria: this.idCategoriaSelecionada
    });
  }

  alterarMes(valor: number): void {
    this.mesSelecionado = Number(valor);
  }

  alterarAno(valor: number): void {
    this.anoSelecionado = Number(valor);
  }

  alterarCategoria(valor: number | null): void {
    this.idCategoriaSelecionada = valor;
  }

  alternarPeriodoPersonalizado(): void {
    this.personalizarPeriodo = !this.personalizarPeriodo;

    if (this.personalizarPeriodo) {
      this.dataInicialPersonalizada = this.formatarData(
        new Date(this.anoSelecionado, this.mesSelecionado - 1, 1)
      );

      this.dataFimPersonalizada = this.formatarData(
        new Date(this.anoSelecionado, this.mesSelecionado, 0)
      );
    }
  }

  private sincronizarPeriodo(): void {
    if (!this.dataInicialAtual) {
      return;
    }

    const [ano, mes] = this.dataInicialAtual.split('-').map(Number);

    if (!ano || !mes) {
      return;
    }

    this.anoSelecionado = ano;
    this.mesSelecionado = mes;

    this.dataInicialPersonalizada = this.dataInicialAtual;
    this.dataFimPersonalizada = this.dataFimAtual || this.dataInicialAtual;

    this.atualizarAnos();
  }

  private atualizarAnos(): void {
    const anosComFaturamento = this.anosDisponiveis.filter(ano => !!ano);

    const base = anosComFaturamento.length > 0
      ? anosComFaturamento
      : Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);

    this.anos = [...new Set([...base, this.anoSelecionado])]
      .sort((a, b) => b - a);
  }

  private formatarData(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }
}
