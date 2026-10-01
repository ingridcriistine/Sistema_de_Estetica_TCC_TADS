import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Menu } from '../../components/menu/menu';
import { Table } from "../../components/table/table";
import { TitleFilter } from "../../components/title-filter/title-filter";
import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';

@Component({
  selector: 'app-servicos',
  imports: [CommonModule, Menu, Table, TitleFilter, ModalCadastro, ModalEdicao],
  templateUrl: './servicos.html',
  styleUrl: './servicos.css',
})
export class Servicos {
  modalExcluirAberto = false;
  modalAdicionarAberto = false;
  modalEdicaoAberto = false;

  servicoSelecionado: any = null;

  columns = [
    {
      title: 'Categoria',
      field: 'categoria'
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

  servicos = [
    { categoria: 'Massoterapia', nome: 'Serviço 1', descricao: 'Descrição do serviço 1', preco: 'R$ 100,00' },
    { categoria: 'Estética Facial', nome: 'Serviço 2', descricao: 'Descrição do serviço 2', preco: 'R$ 150,00' },
    { categoria: 'Estética Corporal', nome: 'Serviço 3', descricao: 'Descrição do serviço 3', preco: 'R$ 200,00' },
    { categoria: 'Depilação', nome: 'Serviço 4', descricao: 'Descrição do serviço 4', preco: 'R$ 80,00' },
  ];

  servicoFields: ModalField[] = [

    {
      name: 'categoria',
      label: 'Categoria',
      type: 'select',
      options: [
        { label: 'Massoterapia', value: 'Massoterapia' },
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

  visualizarServico(servico: any) {
    console.log('Visualizar serviço:', servico);
  }

  editarServico(servico: any) {
    console.log('Serviço editado:', servico);
  }

  excluirServico(servico: any) {
    console.log('Excluir serviço:', servico);
  }

  adicionarServico(servico: any) {
    console.log('Adicionar serviço:', servico);
  }

  buscarServicos(valor: string) {
    console.log('Buscar:', valor);
  }

  abrirModalAdicionarServico() {
    this.modalAdicionarAberto = true;
  }

  abrirModalEdicao(servico: any) {
    this.servicoSelecionado = servico;
    this.modalEdicaoAberto = true;
  }

  fecharModalAdicionarServico() {
    this.modalAdicionarAberto = false;
  }

  fecharModalEdicao() {
    this.modalEdicaoAberto = false;
    this.servicoSelecionado = null;
  }
}
