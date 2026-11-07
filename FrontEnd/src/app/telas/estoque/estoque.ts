import { Component, OnInit } from '@angular/core';
import { TitleFilter } from '../../components/title-filter/title-filter';
import { Table, TableColumn } from '../../components/table/table';
import { TabelaEstoque } from './components/tabela-estoque/tabela-estoque';
import { Menu } from '../../components/menu/menu';
import { ModalBaixaEstoque } from './components/modal-baixa/modal-baixa';
import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalExclusao } from '../../components/modal-exclusao/modal-exclusao';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';
import { HistoricoEstoque } from '../../models/estoque/estoque.models';
import { EstoqueService } from '../../services/estoque/estoque.service';
import { ProdutoService } from '../../services/produto/produto.service';
import { ProdutoResponseDTO } from '../../models/produto/produto.response.dto';
import { EstoqueResponseDTO, EstoqueResumoResponseDTO } from '../../models/estoque/estoque.response.dto';
import { EntradaEstoqueForm } from '../../models/estoque/estoque.dto';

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
    private produtoService: ProdutoService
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

  historico: HistoricoEstoque[] = [
    {
      id: 1,
      quantidade: 10,
      dataEntrada: '20/06/2026',
      produto: 'Descrição do procedimento',
      descricao: '',
      dataVencimento: '30/10/2026',
      dataAlteracao: '25/06/2026'
    },
    {
      id: 2,
      quantidade: 2,
      dataEntrada: '20/07/2026',
      produto: 'Luva branca',
      descricao: 'Luva branca caixa com 100un',
      dataVencimento: '30/11/2026',
      dataAlteracao: '21/07/2026'
    },
    {
      id: 3,
      quantidade: 15,
      dataEntrada: '20/08/2026',
      produto: 'Óleo de argan',
      descricao: 'Frasco com 100ml',
      dataVencimento: '30/12/2026',
      dataAlteracao: '21/08/2026'
    }
  ];

  colunasHistorico: TableColumn[] = [
    { title: 'Quantidade', field: 'quantidade' },
    { title: 'Data de entrada', field: 'dataEntrada' },
    { title: 'Produto', field: 'produto' },
    { title: 'Descrição', field: 'descricao' },
    { title: 'Data de vencimento', field: 'dataVencimento' },
    { title: 'Data alteração', field: 'dataAlteracao' }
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
      error: (erro) => console.error('Erro ao carregar produtos:', erro)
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
        console.error('Erro ao carregar estoque:', erro);
        this.carregando = false;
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
        console.error('Erro ao carregar entradas:', erro);
      }
    });
  }

  selecionarAba(aba: 'estoque' | 'historico') {
    this.abaSelecionada = aba;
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
        this.fecharEntradaItem();
        this.carregarEstoque();
      },
      error: (erro) => console.error('Erro ao cadastrar entrada:', erro)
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
        this.fecharDarBaixa();
        this.carregarEstoque();
        this.carregarEntradas(idProduto);
      },
      error: (erro) => {
        console.error('Erro ao dar baixa no estoque:', erro);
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
        this.fecharModalEdicao();
        this.carregarEstoque();
        this.carregarEntradas(lote.idProduto);
      },
      error: (erro) => {
        console.error('Erro ao atualizar entrada:', erro);
      }
    });
  }

  excluirLote(lote: EstoqueResponseDTO): void {
    this.estoqueService.excluir(lote.idEstoque).subscribe({
      next: () => {
        this.carregarEstoque();
        this.carregarEntradas(lote.idProduto);
      },
      error: (erro) => {
        console.error('Erro ao excluir entrada:', erro);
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