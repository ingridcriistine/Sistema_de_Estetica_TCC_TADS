import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DashboardCategoriaDTO } from '../../../../models/financeiro/dashboard.categoria.dto';

export interface FiltroFinanceiro {
  dataInicial: string;
  dataFim: string;
  idCategoria: number | null;
}

@Component({
  selector: 'app-filtro-financeiro',
  standalone: true,
  imports: [],
  templateUrl: './filtro-financeiro.html',
  styleUrl: './filtro-financeiro.css'
})
export class FiltroFinanceiroComponent {

  @Input() categorias: DashboardCategoriaDTO[] = [];
  @Input() idCategoriaSelecionada: number | null = null;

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

  anos: number[] = Array.from(
    { length: 6 },
    (_, i) => new Date().getFullYear() - i
  );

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

  alterarMes(valor: string): void {
    this.mesSelecionado = Number(valor);
  }

  alterarAno(valor: string): void {
    this.anoSelecionado = Number(valor);
  }

  alterarCategoria(valor: string): void {
    this.idCategoriaSelecionada = valor === 'todas' ? null : Number(valor);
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

  private formatarData(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }
}