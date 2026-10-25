import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Menu } from '../../components/menu/menu';
import { Table, TableColumn } from '../../components/table/table';
import { TitleFilter } from '../../components/title-filter/title-filter';
import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';
import { TipoService } from '../../services/tipo/tipo.service';
import { TipoResponseDTO } from '../../models/tipo/tipo-response.dto';
import { TipoDTO } from '../../models/tipo/tipo.dto';

@Component({
  selector: 'app-produtos',
  imports: [
    CommonModule,
    Menu,
    Table,
    TitleFilter,
    ModalCadastro,
    ModalEdicao
  ],
  templateUrl: './produtos.html',
  styleUrl: './produtos.css'
})
export class Produtos {

  abaSelecionada: 'produtos' | 'tipos' = 'produtos';

  busca = '';
  filtro = '';

  modalAdicionarProdutoAberto = false;
  modalEdicaoProdutoAberto = false;
  modalAdicionarTipoAberto = false;
  modalEdicaoTipoAberto = false;

  produtoSelecionado: any = null;
  tipoSelecionado: any = null;

  produtos = [
    {
      id: 1,
      tipo: {
        nome: 'Descartáveis',
        cor: '#7FE6E1'
      },
      nome: 'Touca descartável',
      descricao: 'Touca descartável para procedimentos estéticos',
      quantidadeMinima: 20
    },
    {
      id: 2,
      tipo: {
        nome: 'Cosméticos',
        cor: '#A200FF'
      },
      nome: 'Creme facial',
      descricao: 'Creme hidratante para tratamento facial',
      quantidadeMinima: 5
    },
    {
      id: 3,
      tipo: {
        nome: 'Descartáveis',
        cor: '#7FE6E1'
      },
      nome: 'Luvas descartáveis',
      descricao: 'Luvas para utilização durante procedimentos',
      quantidadeMinima: 30
    },
    {
      id: 4,
      tipo: {
        nome: 'Cosméticos',
        cor: '#A200FF'
      },
      nome: 'Protetor solar',
      descricao: 'Protetor solar para procedimentos faciais',
      quantidadeMinima: 10
    },
    {
      id: 5,
      tipo: {
        nome: 'Higiene',
        cor: '#A9A9A9'
      },
      nome: 'Sabonete líquido',
      descricao: 'Sabonete líquido para higiene pessoal',
      quantidadeMinima: 15
    }
  ];

  tipos: TipoResponseDTO[] = [];

  constructor(private tipoService: TipoService) { }

  ngOnInit(): void {
    this.listarTipos();
  }

  listarTipos(): void {
    this.tipoService.listar().subscribe({
      next: (tipos) => {
        this.tipos = tipos;
      },
      error: (erro) => {
        console.error('Erro ao listar tipos:', erro);
      }
    });
  }

  produtoColumns: TableColumn[] = [
    {
      title: 'Tipo',
      field: 'tipo',
      type: 'category'
    },
    {
      title: 'Nome',
      field: 'nome'
    },
    {
      title: 'Descrição',
      field: 'descricao'
    },
    {
      title: 'Quantidade Mínima',
      field: 'quantidadeMinima'
    }
  ];

  tipoColumns: TableColumn[] = [
    {
      title: 'Descrição do Tipo',
      field: 'descricao'
    },
    {
      title: 'Cor de identificação',
      field: 'cor',
      type: 'color'
    }
  ];

  produtoFields: ModalField[] = [
    {
      name: 'tipo',
      label: 'Tipo',
      type: 'select',
      options: [
        { label: 'Descartáveis', value: 'Descartáveis' },
        { label: 'Cosméticos', value: 'Cosméticos' },
        { label: 'Higiene', value: 'Higiene' },
        { label: 'Equipamentos', value: 'Equipamentos' }
      ],
      colSpan: 2
    },
    {
      name: 'nome',
      label: 'Nome',
      type: 'text'
    },
    {
      name: 'quantidadeMinima',
      label: 'Quantidade Mínima',
      type: 'number'
    },
    {
      name: 'descricao',
      label: 'Descrição',
      type: 'textarea',
      colSpan: 2
    },
  ];

  tipoFields: ModalField[] = [
    {
      name: 'descricao',
      label: 'Descrição',
      type: 'text',
      colSpan: 2
    },
    {
      name: 'cor',
      label: 'Cor de identificação',
      type: 'color',
      colSpan: 2
    }
  ];

  get itensTabela() {
    if (this.abaSelecionada === 'produtos') {
      return this.produtosFiltrados;
    }

    return this.tiposFiltrados;
  }

  get colunasTabela() {
    if (this.abaSelecionada === 'produtos') {
      return this.produtoColumns;
    }

    return this.tipoColumns;
  }

  get tituloBotao() {
    return this.abaSelecionada === 'produtos'
      ? 'Adicionar produto'
      : 'Adicionar tipo';
  }

  get descricaoTabela() {
    return this.abaSelecionada === 'produtos'
      ? 'Lista completa de produtos cadastrados.'
      : 'Lista completa de categorias cadastradas.';
  }

  get produtosFiltrados() {
    if (!this.busca.trim()) {
      return this.produtos;
    }

    const termo = this.busca.toLowerCase();

    return this.produtos.filter(produto =>
      produto.tipo.nome.toLowerCase().includes(termo) ||
      produto.nome.toLowerCase().includes(termo) ||
      produto.descricao.toLowerCase().includes(termo)
    );
  }

  get tiposFiltrados() {
    if (!this.busca.trim()) {
      return this.tipos;
    }

    const termo = this.busca.toLowerCase();

    return this.tipos.filter(tipo =>
      tipo.descricao.toLowerCase().includes(termo)
    );
  }

  selecionarAba(aba: 'produtos' | 'tipos') {
    this.abaSelecionada = aba;
    this.busca = '';
  }

  buscar(valor: string) {
    this.busca = valor;
  }

  filtrar(valor: string) {
    this.filtro = valor;
  }

  get opcoesFiltro() {
    return [
      {
        label: 'Cosméticos',
        value: 'Cosméticos'
      },
      {
        label: 'Descartáveis',
        value: 'Descartáveis'
      },
      {
        label: 'Higiene',
        value: 'Higiene'
      },
      {
        label: 'Equipamentos',
        value: 'Equipamentos'
      }
    ];
  }

  abrirModalAdicionarProduto() {
    this.modalAdicionarProdutoAberto = true;
  }

  fecharModalAdicionarProduto() {
    this.modalAdicionarProdutoAberto = false;
  }

  abrirModalAdicionarTipo() {
    this.modalAdicionarTipoAberto = true;
  }

  fecharModalAdicionarTipo() {
    this.modalAdicionarTipoAberto = false;
  }

  abrirModalEdicaoProduto(produto: any) {
    this.produtoSelecionado = produto;
    this.modalEdicaoProdutoAberto = true;
  }

  fecharModalEdicaoProduto() {
    this.modalEdicaoProdutoAberto = false;
    this.produtoSelecionado = null;
  }

  abrirModalEdicaoTipo(tipo: any) {
    this.tipoSelecionado = tipo;
    this.modalEdicaoTipoAberto = true;
  }

  fecharModalEdicaoTipo() {
    this.modalEdicaoTipoAberto = false;
    this.tipoSelecionado = null;
  }

  adicionarProduto(produto: any) {
    console.log('Abrir modal de adicionar produto', produto);
  }

  adicionarTipo(tipo: TipoDTO) {
    this.tipoService.cadastrar(tipo).subscribe({
      next: () => {
        this.listarTipos();
        this.fecharModalAdicionarTipo();
      },
      error: (erro) => {
        console.error('Erro ao cadastrar tipo:', erro);
        alert(
          erro.error?.message || 'Não foi possível cadastrar o tipo.'
        );
      }
    });
  }

  visualizarProduto(item: any) {
    console.log('Visualizar produto:', item);
  }

  editarProduto(item: any) {
    this.produtoSelecionado = item;
  }

  excluirProduto(item: any) {
    console.log('Excluir produto:', item);
  }

  visualizarTipo(item: any) {
    console.log('Visualizar tipo:', item);
  }

  editarTipo(tipo: TipoDTO) {
    if (!this.tipoSelecionado) {
      return;
    }

    const id = this.tipoSelecionado.idTipo;

    this.tipoService.atualizar(id, tipo).subscribe({
      next: () => {
        this.listarTipos();
        this.fecharModalEdicaoTipo();
      },
      error: (erro) => {
        console.error('Erro ao editar tipo:', erro);
        alert(
          erro.error?.message || 'Não foi possível editar o tipo.'
        );
      }
    });
  }

  excluirTipo(tipo: TipoResponseDTO) {
    this.tipoService.excluir(tipo.idTipo).subscribe({
      next: () => {
        this.listarTipos();
      },
      error: (erro) => {
        console.error('Erro ao excluir tipo:', erro);
        alert(
          erro.error?.message || 'Não foi possível excluir o tipo.'
        );
      }
    });
  }
}