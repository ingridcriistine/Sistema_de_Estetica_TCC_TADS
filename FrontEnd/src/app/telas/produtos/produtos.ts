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
import { ProdutoService } from '../../services/produto/produto.service';
import { ProdutoResponseDTO } from '../../models/produto/produto.response.dto';
import { ProdutoDTO } from '../../models/produto/produto.dto';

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

  produtos: ProdutoResponseDTO[] = [];
  tipos: TipoResponseDTO[] = [];

  constructor(
    private tipoService: TipoService,
    private produtoService: ProdutoService
  ) { }

  ngOnInit(): void {
    this.carregarTipos();
    this.carregarProdutos();
  }

  carregarTipos(): void {
    this.tipoService.listar().subscribe({
      next: (tipos) => {
        this.tipos = tipos;
      },
      error: (erro) => {
        console.error('Erro ao listar tipos:', erro);
      }
    });
  }

  carregarProdutos(): void {
    this.produtoService.listar().subscribe({
      next: (produtos) => {
        this.produtos = produtos;
      },
      error: (erro) => {
        console.error('Erro ao carregar produtos:', erro);
      }
    });
  }

  produtoColumns: TableColumn[] = [
    {
      title: 'Tipo',
      field: 'tipo',
      type: 'badge',
      displayConfig: {
        labelField: 'tipo',
        colorField: 'corTipo'
      }
    },
    { title: 'Nome', field: 'nome' },
    { title: 'Descrição', field: 'descricao' },
    { title: 'Quantidade Mínima', field: 'estoqueMin' }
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

  get produtoFields(): ModalField[] {
  return [
    {
      name: 'idTipo',
      label: 'Tipo',
      type: 'select',
      required: true,
      colSpan: 2,
      options: this.tipos.map(tipo => ({
        label: tipo.descricao,
        value: tipo.idTipo
      }))
    },
    {
      name: 'nome',
      label: 'Nome',
      type: 'text',
      required: true
    },
    {
      name: 'estoqueMin',
      label: 'Quantidade mínima',
      type: 'number',
      required: true
    },
    {
      name: 'descricao',
      label: 'Descrição',
      type: 'textarea',
      required: true,
      colSpan: 2
    }
  ];
}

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
    const termo = this.busca.trim().toLowerCase();

    return this.produtos.filter(produto => {
      const correspondeBusca =
        !termo ||
        produto.tipo.toLowerCase().includes(termo) ||
        produto.nome.toLowerCase().includes(termo);

      const correspondeTipo =
        !this.filtro ||
        produto.tipo === this.filtro;

      return correspondeBusca && correspondeTipo;
    });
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
    return this.tipos.map(tipo => ({
      label: tipo.descricao,
      value: tipo.descricao
    }));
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

  abrirModalEdicaoProduto(produto: ProdutoResponseDTO) {
    this.produtoSelecionado = produto;
    this.modalEdicaoProdutoAberto = true;
  }

  fecharModalEdicaoProduto() {
    this.modalEdicaoProdutoAberto = false;
    this.produtoSelecionado = null;
  }

  abrirModalEdicaoTipo(tipo: TipoResponseDTO) {
    this.tipoSelecionado = tipo;
    this.modalEdicaoTipoAberto = true;
  }

  fecharModalEdicaoTipo() {
    this.modalEdicaoTipoAberto = false;
    this.tipoSelecionado = null;
  }

  adicionarProduto(produto: ProdutoDTO) {
    this.produtoService.cadastrar(produto).subscribe({
      next: () => {
        this.carregarProdutos();
        this.fecharModalAdicionarProduto();
      },
      error: (erro) => {
        const mensagem = erro.error?.message || 'Erro ao cadastrar produto.';
        alert(mensagem);
      }
    });
  }

  adicionarTipo(tipo: TipoDTO) {
    this.tipoService.cadastrar(tipo).subscribe({
      next: () => {
        this.carregarTipos();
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

  editarProduto(produto: ProdutoDTO) {
    const id = this.produtoSelecionado.idProduto;

    this.produtoService.atualizar(id, produto).subscribe({
      next: () => {
        this.carregarProdutos();
        this.fecharModalEdicaoProduto();
      },
      error: (erro) => {
        const mensagem = erro.error?.message || 'Erro ao editar produto.';
        alert(mensagem);
      }
    });
  }

  excluirProduto(produto: ProdutoResponseDTO) {
    this.produtoService.excluir(produto.idProduto).subscribe({
      next: () => {
        this.carregarProdutos();
      },
      error: (erro) => {
        const mensagem = erro.error?.message || 'Erro ao excluir produto.';
        alert(mensagem);
      }
    });
  }

  editarTipo(tipo: TipoDTO) {
    if (!this.tipoSelecionado) {
      return;
    }

    const id = this.tipoSelecionado.idTipo;

    this.tipoService.atualizar(id, tipo).subscribe({
      next: () => {
        this.carregarTipos();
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
        this.carregarTipos();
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