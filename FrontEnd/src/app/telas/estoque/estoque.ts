import { Component } from '@angular/core';
import { TitleFilter } from '../../components/title-filter/title-filter';
import { Table, TableColumn } from '../../components/table/table';
import { TabelaEstoque } from './components/tabela-estoque/tabela-estoque';
import { HistoricoEstoque, ItemEstoque, LoteEstoque } from '../../models/estoque/estoque.dto';
import { Menu } from '../../components/menu/menu';
import { ModalBaixaEstoque } from './components/modal-baixa/modal-baixa';
import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalExclusao } from '../../components/modal-exclusao/modal-exclusao';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';

export interface ProdutoEstoqueOption {
  id: number;
  nome: string;
}

export interface EntradaEstoqueForm {
  produtoId: number;
  quantidade: number;
  dataEntrada: string;
  dataVencimento: string;
}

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
export class Estoque {

  abaSelecionada: 'estoque' | 'historico' = 'estoque';
  modalEntradaAberto = false;
  modalBaixaAberto = false;
  modalEdicaoAberto = false;
  loteSelecionado: LoteEstoque | null = null;

  estoqueFields: ModalField[] = [
      {
        name: 'produto',
        label: 'Produto',
        type: 'select',
        options: [
          { label: 'Luva branca', value: 'Luva branca' },
          { label: 'Óleo de argan', value: 'Óleo de argan' },
          { label: 'Descrição do procedimento', value: 'Descrição do procedimento' }
        ],
        colSpan: 2
      },
      {
        name: 'quantidade',
        label: 'Quantidade',
        type: 'number',
        colSpan: 1
      },
      {
        name: 'Data de vencimento',
        label: 'Data de vencimento',
        type: 'date',
        colSpan: 1
      }
    ];

  itens: ItemEstoque[] = [
    {
      id: 1,
      quantidade: 10,
      produto: 'Descrição do procedimento',
      descricao: '',
      tipo: {
        nome: 'Estética',
        cor: '#7FE6E1'
      },
      quantidadeMinima: 3,
      proximoVencimento: 1,
      lotes: [
        {
          id: 1,
          produtoId: 1,
          produto: 'Descrição do procedimento',
          dataEntrada: '20/06/2026',
          dataVencimento: '30/10/2026',
          quantidade: 10
        }
      ]
    },
    {
      id: 2,
      quantidade: 2,
      produto: 'Luva branca',
      descricao: 'Luva branca caixa com 100un',
      tipo: {
        nome: 'Descartáveis',
        cor: '#F5AAE1'
      },
      quantidadeMinima: 1,
      proximoVencimento: 0,
      lotes: [
        {
          id: 2,
          produtoId: 2,
          produto: 'Luva branca',
          dataEntrada: '20/07/2026',
          dataVencimento: '30/11/2026',
          quantidade: 2
        }
      ]
    },
    {
      id: 3,
      quantidade: 15,
      produto: 'Óleo de argan',
      descricao: 'Frasco com 100ml',
      tipo: {
        nome: 'Cosméticos',
        cor: '#BEA0E6'
      },
      quantidadeMinima: 3,
      proximoVencimento: 0,
      lotes: [
        {
          id: 3,
          produtoId: 3,
          produto: 'Óleo de argan',
          dataEntrada: '20/06/2026',
          dataVencimento: '30/10/2026',
          quantidade: 5
        },
        {
          id: 4,
          produtoId: 3,
          produto: 'Óleo de argan',
          dataEntrada: '20/07/2026',
          dataVencimento: '30/11/2026',
          quantidade: 5
        },
        {
          id: 5,
          produtoId: 3,
          produto: 'Óleo de argan',
          dataEntrada: '20/08/2026',
          dataVencimento: '30/12/2026',
          quantidade: 5
        }
      ]
    }
  ];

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

  get produtosOptions(): ProdutoEstoqueOption[] {
    return this.itens.map(item => ({
      id: item.id,
      nome: item.produto
    }));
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

  salvarEntrada(entrada: EntradaEstoqueForm) {
    console.log('Nova entrada:', entrada);

    this.modalEntradaAberto = false;
  }

  buscar(valor: string) {
    console.log('Busca:', valor);
  }

  abrirDarBaixa(lote: LoteEstoque) {
    this.loteSelecionado = lote;
    this.modalBaixaAberto = true;
  }

  fecharDarBaixa() {
    this.modalBaixaAberto = false;
    this.loteSelecionado = null;
  }

  confirmarDarBaixa(quantidade: number) {
    if (!this.loteSelecionado) {
      return;
    }

    console.log(
      'Dar baixa:',
      this.loteSelecionado,
      quantidade
    );

    this.modalBaixaAberto = false;
    this.loteSelecionado = null;
  }

  editarLote(lote: LoteEstoque) {
    console.log('Editar:', lote);
  }

  excluirLote(lote: LoteEstoque) {
    console.log('Excluir:', lote);
  }

  abrirModalEdicao(lote: LoteEstoque) {
    this.loteSelecionado = lote;
    this.modalEdicaoAberto = true;
  }

  fecharModalEdicao() {
    this.modalEdicaoAberto = false;
    this.loteSelecionado = null;
  }
}