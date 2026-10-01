import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Menu } from '../../components/menu/menu';
import { Table } from "../../components/table/table";
import { TitleFilter } from "../../components/title-filter/title-filter";
import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalVisualizacao } from '../../components/modal-visualizacao/modal-visualizacao';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';

@Component({
  selector: 'app-clientes',
  imports: [CommonModule, Menu, Table, TitleFilter, ModalCadastro, ModalVisualizacao, ModalEdicao],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css',
})
export class Clientes {

  modalExclusirAberto = false;
  modalAdicionarAberto = false;
  modalVisualizacaoAberto = false;
  modalEdicaoAberto = false;

  clienteSelecionado: any = null;

  columns = [
    {
      title: 'Nome',
      field: 'nome'
    },
    {
      title: 'E-mail',
      field: 'email'
    },
    {
      title: 'Telefone',
      field: 'telefone'
    },
    {
      title: 'Cidade',
      field: 'cidade'
    },
    {
      title: 'Estado',
      field: 'estado'
    }
  ];

  clientes = [
    { nome: 'Cliente 1', email: 'cliente1@email.com', telefone: '(11) 1234-5678', cidade: 'São Paulo', estado: 'SP' },
    { nome: 'Cliente 2', email: 'cliente2@email.com', telefone: '(22) 9876-5432', cidade: 'Rio de Janeiro', estado: 'RJ' },
    { nome: 'Cliente 3', email: 'cliente3@email.com', telefone: '(33) 4567-8901', cidade: 'Brasília', estado: 'DF' },
    { nome: 'Cliente 4', email: 'cliente4@email.com', telefone: '(44) 3210-9876', cidade: 'Salvador', estado: 'BA' },
    { nome: 'Cliente 5', email: 'cliente5@email.com', telefone: '(55) 7890-1234', cidade: 'Fortaleza', estado: 'CE' },
    { nome: 'Cliente 6', email: 'cliente6@email.com', telefone: '(66) 6543-2109', cidade: 'Manaus', estado: 'AM' },
    { nome: 'Cliente 7', email: 'cliente7@email.com', telefone: '(77) 9876-5432', cidade: 'Curitiba', estado: 'PR' },
    { nome: 'Cliente 8', email: 'cliente8@email.com', telefone: '(88) 1234-5678', cidade: 'Recife', estado: 'PE' },
    { nome: 'Cliente 9', email: 'cliente9@email.com', telefone: '(99) 4567-8901', cidade: 'Porto Alegre', estado: 'RS' },
    { nome: 'Cliente 10', email: 'cliente10@email.com', telefone: '(00) 3210-9876', cidade: 'Belo Horizonte', estado: 'MG' },
    { nome: 'Cliente 11', email: 'cliente11@email.com', telefone: '(11) 7890-1234', cidade: 'Goiânia', estado: 'GO' },
    { nome: 'Cliente 12', email: 'cliente12@email.com', telefone: '(22) 6543-2109', cidade: 'Campinas', estado: 'SP' }
  ];

  clientFields: ModalField[] = [

    {
      name: 'cpf',
      label: 'CPF',
      type: 'text'
    },

    {
      name: 'dataNascimento',
      label: 'Data de Nascimento',
      type: 'date'
    },

    {
      name: 'nome',
      label: 'Nome',
      type: 'text',
      required: true,
      colSpan: 2
    },

    {
      name: 'email',
      label: 'E-mail',
      type: 'email',
      required: true,
      colSpan: 2
    },

    {
      name: 'cep',
      label: 'CEP',
      type: 'text'
    },

    {
      name: 'telefone',
      label: 'Telefone',
      type: 'text',
      required: true
    },

    {
      name: 'logradouro',
      label: 'Logradouro',
      type: 'text'
    },

    {
      name: 'numero',
      label: 'Número',
      type: 'number'
    },

    {
      name: 'cidade',
      label: 'Cidade',
      type: 'text'
    },

    {
      name: 'estado',
      label: 'Estado',
      type: 'text'
    }

  ];

  visualizarCliente(cliente: any) {
    console.log('VVisualizar cliente:', cliente);
  }

  editarCliente(cliente: any) {
    console.log('Cliente editado:', cliente);
  }

  excluirCliente(cliente: any) {
    console.log('Excluir cliente:', cliente);
  }

  adicionarCliente(cliente: any) {
    console.log('Adicionar cliente:', cliente);
  }

  buscarClientes(valor: string) {
    console.log('Buscar:', valor);
  }

  abrirModalAdicionarCliente() {
    this.modalAdicionarAberto = true;
  }

  abrirModalVisualizacao(cliente: any) {
    this.clienteSelecionado = cliente;
    this.modalVisualizacaoAberto = true;
  }

  abrirModalEdicao(cliente: any) {
    this.clienteSelecionado = cliente;
    this.modalEdicaoAberto = true;
  }

  fecharModalAdicionarCliente() {
    this.modalAdicionarAberto = false;
  }

  fecharModalVisualizacao() {
    this.modalVisualizacaoAberto = false;
    this.clienteSelecionado = null;
  }

  fecharModalEdicao() {
    this.modalEdicaoAberto = false;
    this.clienteSelecionado = null;
  }
}
