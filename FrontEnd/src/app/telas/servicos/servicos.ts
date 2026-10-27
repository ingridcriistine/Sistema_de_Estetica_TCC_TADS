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

  constructor(private categoriaService: CategoriaService) {}

  ngOnInit(): void {
    this.carregarCategorias();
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
      title: 'Categoria',
      field: 'categoria',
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
      title: 'Preço',
      field: 'preco'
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

  servicos = [
    {
      categoria: {
        nome: 'Massoterapia',
        cor: '#7FE6E1'
      },
      nome: 'Massagem antrítica',
      descricao: 'Descrição do procedimento',
      preco: 'R$ 75,00'
    },
    {
      categoria: {
        nome: 'Botox',
        cor: '#F5AAE1'
      },
      nome: 'Preenchimento Labial',
      descricao: 'Descrição do procedimento e benefícios',
      preco: 'R$ 75,00'
    },
    {
      categoria: {
        nome: 'Massoterapia',
        cor: '#7FE6E1'
      },
      nome: 'Massagem relaxante',
      descricao: 'Massagem para relaxamento muscular',
      preco: 'R$ 100,00'
    },
    {
      categoria: {
        nome: 'Estética Facial',
        cor: '#BEA0E6'
      },
      nome: 'Limpeza de pele',
      descricao: 'Limpeza facial profunda',
      preco: 'R$ 120,00'
    },
    {
      categoria: {
        nome: 'Estética Corporal',
        cor: '#F5AAE1'
      },
      nome: 'Drenagem linfática',
      descricao: 'Procedimento corporal',
      preco: 'R$ 90,00'
    },
    {
      categoria: {
        nome: 'Depilação',
        cor: '#F5AAE1'
      },
      nome: 'Depilação facial',
      descricao: 'Depilação facial completa',
      preco: 'R$ 50,00'
    },
    {
      categoria: {
        nome: 'Massoterapia',
        cor: '#7FE6E1'
      },
      nome: 'Massagem terapêutica',
      descricao: 'Procedimento terapêutico',
      preco: 'R$ 130,00'
    },
    {
      categoria: {
        nome: 'Botox',
        cor: '#F5AAE1'
      },
      nome: 'Aplicação de Botox',
      descricao: 'Procedimento estético facial',
      preco: 'R$ 250,00'
    },
    {
      categoria: {
        nome: 'Estética Facial',
        cor: '#BEA0E6'
      },
      nome: 'Peeling facial',
      descricao: 'Procedimento de renovação da pele',
      preco: 'R$ 150,00'
    },
    {
      categoria: {
        nome: 'Depilação',
        cor: '#F5AAE1'
      },
      nome: 'Depilação corporal',
      descricao: 'Depilação corporal completa',
      preco: 'R$ 100,00'
    }
  ];

  get servicosFiltrados() {
    return this.servicos.filter(servico => {
      const termo = this.busca.trim().toLowerCase();

      const correspondeBusca =
        !termo ||
        servico.nome.toLowerCase().includes(termo) ||
        servico.descricao.toLowerCase().includes(termo) ||
        servico.categoria.nome.toLowerCase().includes(termo);

      const correspondeCategoria =
        !this.filtro ||
        servico.categoria.nome === this.filtro;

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

  servicoFields: ModalField[] = [
    {
      name: 'categoria',
      label: 'Categoria',
      type: 'select',
      options: [
        { label: 'Massoterapia', value: 'Massoterapia' },
        { label: 'Botox', value: 'Botox' },
        { label: 'Estética Facial', value: 'Estética Facial' },
        { label: 'Estética Corporal', value: 'Estética Corporal' },
        { label: 'Depilação', value: 'Depilação' }
      ],
      colSpan: 2
    },
    {
      name: 'nome',
      label: 'Nome',
      type: 'text',
      colSpan: 2
    },
    {
      name: 'descricao',
      label: 'Descrição',
      type: 'textarea',
      colSpan: 2
    },
    {
      name: 'preco',
      label: 'Preço',
      type: 'number',
      colSpan: 2
    }
  ];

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

  adicionarServico(servico: any) {
    console.log('Adicionar serviço:', servico);
    this.servicos.push(servico);
    this.fecharModalAdicionarServico();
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

  editarServico(servico: any) {
    console.log('Serviço editado:', servico);

    this.fecharModalEdicaoServico();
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

  excluirServico(servico: any) {
    console.log('Excluir serviço:', servico);

    this.servicos = this.servicos.filter(item => item !== servico);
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