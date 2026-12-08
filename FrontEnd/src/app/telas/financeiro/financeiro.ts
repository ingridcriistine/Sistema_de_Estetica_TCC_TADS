import { Component, OnInit } from '@angular/core';
import { GraficoServicosComponent } from './components/grafico-servicos/grafico-servicos';
import { GraficoMensalCategoriaComponent } from './components/grafico-mensal-categoria/grafico-mensal-categoria';
import { FiltroFinanceiroComponent } from './components/filtro-financeiro/filtro-financeiro';
import { Menu } from '../../components/menu/menu';
import { DashboardMensalCategoriaDTO } from '../../models/financeiro/dashboard.mensal.categoria.dto';
import { DashboardServicoDTO } from '../../models/financeiro/dashboard.servico.dto';
import { DashboardCategoriaDTO } from '../../models/financeiro/dashboard.categoria.dto';
import { DashboardFinanceiroService } from '../../services/financeiro/dashboard.financeiro.service';
import { FiltroFinanceiro } from '../../models/financeiro/filtro.financeiro';
import { mostrarErro } from '../../services/notificacao/error-popup.service';

@Component({
  selector: 'app-financeiro',
  imports: [
    Menu,
    FiltroFinanceiroComponent,
    GraficoServicosComponent,
    GraficoMensalCategoriaComponent
  ],
  templateUrl: './financeiro.html',
  styleUrl: './financeiro.css',
})

export class Financeiro implements OnInit {

  categorias: DashboardCategoriaDTO[] = [];
  servicos: DashboardServicoDTO[] = [];
  dadosMensais: DashboardMensalCategoriaDTO[] = [];

  servicosFiltrados: DashboardServicoDTO[] = [];
  dadosMensaisFiltrados: DashboardMensalCategoriaDTO[] = [];

  dataInicial = '';
  dataFim = '';
  idCategoriaSelecionada: number | null = null;
  anosDisponiveis: number[] = [];

  constructor(
    private dashboardFinanceiroService: DashboardFinanceiroService
  ) {}

  ngOnInit(): void {
    this.carregarPeriodoPadrao();
  }

  private carregarPeriodoPadrao(): void {
    this.dashboardFinanceiroService.buscarPeriodoPadrao().subscribe({
      next: (periodo) => {
        this.dataInicial = periodo.dataInicial;
        this.dataFim = periodo.dataFim;

        this.definirAnosDisponiveis(
          periodo.primeiraData,
          periodo.ultimaData
        );

        this.carregarDados();
      },
      error: () => {
        this.usarMesAtual();
        this.carregarDados();
      }
    });
  }

  private usarMesAtual(): void {
    const hoje = new Date();

    this.dataInicial = this.formatarData(
      new Date(hoje.getFullYear(), hoje.getMonth(), 1)
    );

    this.dataFim = this.formatarData(
      new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)
    );

    this.anosDisponiveis = [];
  }

  private definirAnosDisponiveis(
    primeiraData: string | null,
    ultimaData: string | null
  ): void {
    if (!primeiraData || !ultimaData) {
      this.anosDisponiveis = [];
      return;
    }

    const anoInicial = Number(primeiraData.substring(0, 4));
    const anoFinal = Number(ultimaData.substring(0, 4));

    this.anosDisponiveis = Array.from(
      { length: anoFinal - anoInicial + 1 },
      (_, i) => anoFinal - i
    );
  }

  carregarDados(): void {
    this.dashboardFinanceiroService.buscarPorCategoria(
      this.dataInicial,
      this.dataFim
    ).subscribe({
      next: (dados) => {
        this.categorias = dados;
      },
      error: () => {}
    });

    this.dashboardFinanceiroService.buscarPorServico(
      this.dataInicial,
      this.dataFim
    ).subscribe({
      next: (dados) => {
        this.servicos = dados;
        this.aplicarFiltroCategoria();
      },
      error: (erro) => {
        mostrarErro('Erro ao carregar faturamento por serviço:', erro);
      }
    });

    this.dashboardFinanceiroService.buscarMensalPorCategoria(
      this.dataInicial,
      this.dataFim
    ).subscribe({
      next: (dados) => {
        this.dadosMensais = dados;
        this.aplicarFiltroCategoria();
      },
      error: (erro) => {
        mostrarErro('Erro ao carregar faturamento mensal:', erro);
      }
    });
  }

  aplicarFiltros(filtros: FiltroFinanceiro): void {
    this.dataInicial = filtros.dataInicial;
    this.dataFim = filtros.dataFim;
    this.idCategoriaSelecionada = filtros.idCategoria;

    this.carregarDados();
  }

  aplicarFiltroCategoria(): void {
    if (this.idCategoriaSelecionada === null) {
      this.servicosFiltrados = [...this.servicos];
      this.dadosMensaisFiltrados = [...this.dadosMensais];
      return;
    }

    this.servicosFiltrados = this.servicos.filter(
      item => item.idCategoria === this.idCategoriaSelecionada
    );

    this.dadosMensaisFiltrados = this.dadosMensais.filter(
      item => item.idCategoria === this.idCategoriaSelecionada
    );
  }

  private formatarData(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }
}