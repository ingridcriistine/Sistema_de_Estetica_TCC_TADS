import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Menu } from '../../components/menu/menu';
import { Table, TableColumn } from '../../components/table/table';
import { TitleFilter } from '../../components/title-filter/title-filter';
import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';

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
export class Servicos {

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

  categorias = [
    {
      id: 1,
      descricao: 'Massoterapia',
      cor: '#7FE6E1'
    },
    {
      id: 2,
      descricao: 'Botox',
      cor: '#F5AAE1'
    },
    {
      id: 3,
      descricao: 'Estética Facial',
      cor: '#BEA0E6'
    }
  ];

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
      colSpan: 2
    },
    {
      name: 'cor',
      label: 'Cor de identificação',
      type: 'color',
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
    return [
      {
        label: 'Massoterapia',
        value: 'Massoterapia'
      },
      {
        label: 'Botox',
        value: 'Botox'
      },
      {
        label: 'Estética Facial',
        value: 'Estética Facial'
      },
      {
        label: 'Estética Corporal',
        value: 'Estética Corporal'
      }
    ];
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

  adicionarCategoria(categoria: any) {
    console.log('Adicionar categoria:', categoria);
    this.categorias.push(categoria);
    this.fecharModalAdicionarCategoria();
  }

  abrirModalEdicaoServico(item: any) {
    this.servicoSelecionado = item;
    this.modalEdicaoServicoAberto = true;
  }

  fecharModalEdicaoServico() {
    this.modalEdicaoServicoAberto = false;
    this.servicoSelecionado = null;
  }

  abrirModalEdicaoCategoria(item: any) {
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

  editarCategoria(categoria: any) {
    console.log('Categoria editada:', categoria);

    this.fecharModalEdicaoCategoria();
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

  excluirCategoria(categoria: any) {
    console.log('Excluir categoria:', categoria);

    this.categorias = this.categorias.filter(item => item !== categoria);
  }

  buscar(valor: string) {
    console.log('Buscar:', valor);
  }
}