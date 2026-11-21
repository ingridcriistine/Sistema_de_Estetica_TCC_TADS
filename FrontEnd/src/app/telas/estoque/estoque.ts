import { mostrarErro, mostrarSucesso } from '../../services/notificacao/error-popup.service';
import { Component, OnInit } from '@angular/core';
import { TitleFilter } from '../../components/title-filter/title-filter';
import { Table, TableColumn } from '../../components/table/table';
import { TabelaEstoque } from './components/tabela-estoque/tabela-estoque';
import { Menu } from '../../components/menu/menu';
import { ModalBaixaEstoque } from './components/modal-baixa/modal-baixa';
import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalExclusao } from '../../components/modal-exclusao/modal-exclusao';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';
import { EstoqueService } from '../../services/estoque/estoque.service';
import { ProdutoService } from '../../services/produto/produto.service';
import { ProdutoResponseDTO } from '../../models/produto/produto.response.dto';
import { EstoqueResponseDTO, EstoqueResumoResponseDTO } from '../../models/estoque/estoque.response.dto';
import { EntradaEstoqueForm } from '../../models/estoque/estoque.dto';
import { HistoricoEstoqueResponseDTO } from '../../models/historico/historico.estoque.response.dto';
import { HistoricoService } from '../../services/historico/historico.estoque.service';

@Component({
  selector: 'app-estoque',
  imports: [
    TitleFilter,
    Table,
    TabelaEstoque,
    Menu,
    ModalBaixaEstoque,
    ModalCadastro,
    ModalExclusao,
    ModalEdicao
  ],
  templateUrl: './estoque.html',
  styleUrl: './estoque.css',
})
export class Estoque implements OnInit {

  ngOnInit(): void {
    this.carregarProdutos();
    this.carregarEstoque();
  }

  abaSelecionada: 'estoque' | 'historico' = 'estoque';
  modalEntradaAberto = false;
  modalBaixaAberto = false;
  modalEdicaoAberto = false;
  
  constructor(
    private estoqueService: EstoqueService,
    private produtoService: ProdutoService,
    private historicoService: HistoricoService
  ) {}
  
  produtos: ProdutoResponseDTO[] = [];
  carregando = false;
  
  estoqueFields: ModalField[] = [
    {
      name: 'idProduto',
      label: 'Produto',
      type: 'select',
      required: true,
      options: [],
      colSpan: 2
    },
    {
      name: 'quantidade',
      label: 'Quantidade',
      type: 'number',
      required: true
    },
    {
      name: 'dataValidade',
      label: 'Data de vencimento',
      type: 'date',
      required: true
    }
  ];

  estoqueEdicaoFields: ModalField[] = [
    {
      name: 'produto',
      label: 'Produto',
      type: 'text',
      required: true,
      readonly: true,
      colSpan: 2
    },
    {
      name: 'quantidade',
      label: 'Quantidade',
      type: 'number',
      required: true
    },
    {
      name: 'dataValidade',
      label: 'Data de vencimento',
      type: 'date'
    }
  ];

  loteSelecionado: EstoqueResponseDTO | null = null;

  itens: EstoqueResumoResponseDTO[] = [];

  entradas: EstoqueResponseDTO[] = [];

  historico: HistoricoEstoqueResponseDTO[] = [];

  colunasHistorico: TableColumn[] = [
    { title: 'Quantidade', field: 'quantidade', type: 'number' },
    { title: 'Data de entrada', field: 'dataEntrada', type: 'date' },
    { title: 'Produto', field: 'produto' },
    { title: 'Descrição', field: 'descricao' },
    { title: 'Data de vencimento', field: 'dataValidade', type: 'date' },
    { title: 'Data alteração', field: 'dataHora', type: 'datetime' }
  ];

  private carregarProdutos(): void {
    this.produtoService.listar().subscribe({
      next: (produtos) => {
        this.produtos = produtos;

        this.estoqueFields[0].options = produtos.map(produto => ({
          label: produto.nome,
          value: produto.idProduto
        }));

        this.carregarEstoque();
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });
  }

  private carregarEstoque(): void {
    this.carregando = true;

    this.estoqueService.listarResumo().subscribe({
      next: (resumo) => {
        this.itens = resumo;
        this.carregando = false;
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });
  }

  carregarEntradas(idProduto: number): void {
    this.entradas = [];

    this.estoqueService.listarPorProduto(idProduto).subscribe({
      next: (entradas) => {
        this.entradas = entradas;
        console.log('Entradas do produto:', entradas);
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });
  }

  carregarHistorico(): void {
    this.historicoService.listarHistoricoEstoque().subscribe({
      next: (historico) => {
        this.historico = historico;
      },
      error: (erro) => {
        mostrarErro(erro, 'Erro ao carregar histórico.');
      }
    });
  }

  selecionarAba(aba: 'estoque' | 'historico') {
    this.abaSelecionada = aba;
    if (aba === 'historico') {
      this.carregarHistorico();
    }
  }

  abrirEntradaItem() {
    this.modalEntradaAberto = true;
  }

  fecharEntradaItem() {
    this.modalEntradaAberto = false;
  }

  salvarEntrada(entrada: EntradaEstoqueForm): void {
    this.estoqueService.cadastrar({
      idProduto: Number(entrada.idProduto),
      quantidade: Number(entrada.quantidade),
      dataValidade: entrada.dataValidade || null
    }).subscribe({
      next: () => {
        mostrarSucesso('Entrada de estoque registrada com sucesso.');
        this.fecharEntradaItem();
        this.carregarEstoque();
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });

    this.modalEntradaAberto = false;
  }

  buscar(valor: string) {
    console.log('Busca:', valor);
  }

  abrirDarBaixa(lote: EstoqueResponseDTO) {
    this.loteSelecionado = lote;
    this.modalBaixaAberto = true;
  }

  fecharDarBaixa() {
    this.modalBaixaAberto = false;
    this.loteSelecionado = null;
  }

  confirmarDarBaixa(quantidade: number): void {
    if (!this.loteSelecionado) {
      return;
    }

    const idEstoque = this.loteSelecionado.idEstoque;
    const idProduto = this.loteSelecionado.idProduto;

    this.estoqueService.darBaixa(idEstoque, { quantidade }).subscribe({
      next: () => {
        mostrarSucesso('Baixa de estoque realizada com sucesso.');
        this.fecharDarBaixa();
        this.carregarEstoque();
        this.carregarEntradas(idProduto);
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });
  }

  editarLote(lote: EstoqueResponseDTO): void {
    const estoqueAtualizado = {
      idProduto: lote.idProduto,
      quantidade: Number(lote.quantidade),
      dataValidade: lote.dataValidade
    };

    this.estoqueService.atualizar(
      lote.idEstoque,
      estoqueAtualizado
    ).subscribe({
      next: () => {
        mostrarSucesso('Lote atualizado com sucesso.');
        this.fecharModalEdicao();
        this.carregarEstoque();
        this.carregarEntradas(lote.idProduto);
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });
  }

  excluirLote(lote: EstoqueResponseDTO): void {
    this.estoqueService.excluir(lote.idEstoque).subscribe({
      next: () => {
        mostrarSucesso('Lote excluído com sucesso.');
        this.carregarEstoque();
        this.carregarEntradas(lote.idProduto);
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });
  }

  abrirModalEdicao(lote: EstoqueResponseDTO) {
    this.loteSelecionado = lote;
    this.modalEdicaoAberto = true;
  }

  fecharModalEdicao() {
    this.modalEdicaoAberto = false;
    this.loteSelecionado = null;
  }
}