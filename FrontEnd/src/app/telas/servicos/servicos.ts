import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Menu } from '../../components/menu/menu';
import { Table, TableColumn } from '../../components/table/table';
import { TitleFilter } from '../../components/title-filter/title-filter';
import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';
import { CategoriaService } from '../../services/categoria/categoria.service';
import { CategoriaResponseDTO } from '../../models/categoria/categoria-response.dto';
import { CategoriaDTO } from '../../models/categoria/categoria.dto';
import { ServicoService } from '../../services/servico/servico.service';
import { ServicoResponseDTO } from '../../models/servico/servico-response.dto';
import { ServicoDTO } from '../../models/servico/servico.dto';

@Component({
  selector: 'app-servicos',
  imports: [
    CommonModule,
    Menu,
    Table,
    TitleFilter,
    ModalCadastro,
    ModalEdicao
  ],
  templateUrl: './servicos.html',
  styleUrl: './servicos.css',
})
export class Servicos implements OnInit {

  constructor(
    private categoriaService: CategoriaService,
    private servicoService: ServicoService
  ) {}

  ngOnInit(): void {
    this.carregarCategorias();
    this.carregarServicos();
  }

  carregarCategorias(): void {
    this.categoriaService.listar().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
      },
      error: (erro) => {
        console.error('Erro ao carregar categorias:', erro);
      }
    });
  }

  carregarServicos(): void {
    this.servicoService.listar().subscribe({
      next: (servicos) => {
        this.servicos = servicos;
      },
      error: (erro) => {
        console.error('Erro ao carregar serviços:', erro);
      }
    });
  }

  abaSelecionada: 'servicos' | 'categorias' = 'servicos';

  modalAdicionarServicoAberto = false;
  modalEdicaoServicoAberto = false;
  modalAdicionarCategoriaAberto = false;
  modalEdicaoCategoriaAberto = false;

  servicoSelecionado: any = null;
  categoriaSelecionada: any = null;
  
  busca = '';
  filtro = '';

  columnsServicos: TableColumn[] = [
    {
      title: 'Nome',
      field: 'nome'
    },
    {
      title: 'Descrição',
      field: 'descricao'
    },
    {
      title: 'Preço',
      field: 'preco'
    },
    {
      title: 'Categoria',
      field: 'categoria',
      type: 'badge',
      displayConfig: {
        labelField: 'categoria',
        colorField: 'corCategoria'
      }
    }
  ];

  columnsCategorias: TableColumn[] = [
    {
      title: 'Cor de identificação',
      field: 'cor',
      type: 'color'
    },
    {
      title: 'Descrição',
      field: 'descricao'
    }
  ];

  get servicosFiltrados() {
    return this.servicos.filter(servico => {
      const termo = this.busca.trim().toLowerCase();

      const correspondeBusca =
        !termo ||
        servico.nome.toLowerCase().includes(termo) ||
        servico.categoria.toLowerCase().includes(termo);

      const correspondeCategoria =
        !this.filtro ||
        servico.categoria === this.filtro;

      return correspondeBusca && correspondeCategoria;
    });
  }

  get categoriasFiltradas() {
    const termo = this.busca.trim().toLowerCase();

    if (!termo) {
      return this.categorias;
    }

    return this.categorias.filter(categoria =>
      categoria.descricao.toLowerCase().includes(termo)
    );
  }

  categorias: CategoriaResponseDTO[] = [];
  servicos: ServicoResponseDTO[] = [];

  get servicoFields(): ModalField[] {
    return [
      {
        name: 'idCategoria',
        label: 'Categoria',
        type: 'select',
        required: true,
        options: this.categorias.map(categoria => ({
          label: categoria.descricao,
          value: categoria.idCategoria
        })),
        colSpan: 2
      },
      { name: 'nome', label: 'Nome', type: 'text', required: true, colSpan: 2 },
      { name: 'descricao', label: 'Descrição', type: 'textarea', colSpan: 2 },
      { name: 'preco', label: 'Preço', type: 'number', required: true, colSpan: 2 }
    ];
  }

  categoriaFields: ModalField[] = [
    {
      name: 'descricao',
      label: 'Descrição',
      type: 'text',
      required: true,
      colSpan: 2
    },
    {
      name: 'cor',
      label: 'Cor de identificação',
      type: 'color',
      required: true,
      colSpan: 2
    }
  ];

  selecionarAba(aba: 'servicos' | 'categorias') {
    this.abaSelecionada = aba;
  }

  filtrar(valor: string) {
    this.filtro = valor;
  }

  get opcoesFiltro() {
    return this.categorias.map(categoria => ({
      label: categoria.descricao,
      value: categoria.descricao
    }));
  }

  abrirModalAdicionarServico() {
    this.modalAdicionarServicoAberto = true;
  }

  fecharModalAdicionarServico() {
    this.modalAdicionarServicoAberto = false;
  }

  abrirModalAdicionarCategoria() {
    this.modalAdicionarCategoriaAberto = true;
  }

  fecharModalAdicionarCategoria() {
    this.modalAdicionarCategoriaAberto = false;
  }

  adicionarServico(servico: ServicoDTO): void {
    const novoServico: ServicoDTO = {
      ...servico,
      idCategoria: Number(servico.idCategoria),
      preco: Number(servico.preco)
    };

    this.servicoService.cadastrar(novoServico).subscribe({
      next: (servicoCadastrado) => {
        this.servicos.push(servicoCadastrado);
        this.fecharModalAdicionarServico();
      },
      error: (erro) => {
        const mensagem = erro.error?.message
          || erro.error?.mensagem
          || 'Não foi possível cadastrar o serviço.';

        alert(mensagem);
      }
    });
}

  adicionarCategoria(categoria: CategoriaDTO) {
    this.categoriaService.cadastrar(categoria).subscribe({
      next: (categoriaCadastrada) => {
        this.categorias.push(categoriaCadastrada);
        this.fecharModalAdicionarCategoria();
      },
      error: (erro) => {
        const mensagem = erro.error?.message
          || erro.error?.mensagem
          || 'Não foi possível cadastrar a categoria.';

        alert(mensagem);
      }
    });
  }

  abrirModalEdicaoServico(item: any) {
    this.servicoSelecionado = item;
    this.modalEdicaoServicoAberto = true;
  }

  fecharModalEdicaoServico() {
    this.modalEdicaoServicoAberto = false;
    this.servicoSelecionado = null;
  }

  abrirModalEdicaoCategoria(item: CategoriaResponseDTO): void {
    this.categoriaSelecionada = item;
    this.modalEdicaoCategoriaAberto = true;
  }

  fecharModalEdicaoCategoria() {
    this.modalEdicaoCategoriaAberto = false;
    this.categoriaSelecionada = null;
  }

  editarItem(item: any) {
    if (this.abaSelecionada === 'servicos') {
      this.editarServico(item);
    } else {
      this.editarCategoria(item);
    }
  }

  editarServico(servico: ServicoDTO): void {
    const id = this.servicoSelecionado?.idServico;

    if (id == null) {
      return;
    }

    const servicoAtualizado: ServicoDTO = {
      ...servico,
      idCategoria: Number(servico.idCategoria),
      preco: Number(servico.preco)
    };

    this.servicoService.atualizar(id, servicoAtualizado).subscribe({
      next: (servicoAtualizado) => {
        this.servicos = this.servicos.map(item =>
          item.idServico === id ? servicoAtualizado : item
        );

        this.fecharModalEdicaoServico();
      },
      error: (erro) => {
        console.error('Erro ao editar serviço:', erro);

        const mensagem = erro.error?.message
          || erro.error?.mensagem
          || 'Não foi possível editar o serviço.';

        alert(mensagem);
      }
    });
  }

  editarCategoria(categoria: CategoriaDTO): void {
    const id = this.categoriaSelecionada?.idCategoria;

    if (id == null) {
      return;
    }

    this.categoriaService.atualizar(id, categoria).subscribe({
      next: (categoriaAtualizada) => {
        this.categorias = this.categorias.map(item =>
          item.idCategoria === id ? categoriaAtualizada : item
        );

        this.fecharModalEdicaoCategoria();
      },
      error: (erro) => {
        console.error('Erro ao editar categoria:', erro);
      }
    });
}

  excluirItem(item: any) {
    if (this.abaSelecionada === 'servicos') {
      this.excluirServico(item);
    } else {
      this.excluirCategoria(item);
    }
  }
  
  excluirServico(servico: ServicoResponseDTO): void {
    this.servicoService.excluir(servico.idServico).subscribe({
      next: () => {
        this.servicos = this.servicos.filter(
          item => item.idServico !== servico.idServico
        );
      },
      error: (erro) => {
        console.error('Erro ao excluir serviço:', erro);

        const mensagem = erro.error?.message
          || erro.error?.mensagem
          || 'Não foi possível excluir o serviço.';

        alert(mensagem);
      }
    });
  }

  excluirCategoria(categoria: CategoriaResponseDTO): void {
    this.categoriaService.excluir(categoria.idCategoria).subscribe({
      next: () => {
        this.categorias = this.categorias.filter(
          item => item.idCategoria !== categoria.idCategoria
        );
      },
      error: (erro) => {
        console.error('Erro ao excluir categoria:', erro);
      }
    });
  }

  buscar(valor: string) {
    this.busca = valor;
  }
}