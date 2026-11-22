import { mostrarErro, mostrarSucesso } from '../../services/notificacao/error-popup.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Menu } from '../../components/menu/menu';
import { Table } from '../../components/table/table';
import { TitleFilter } from '../../components/title-filter/title-filter';

import { ClienteDTO } from '../../models/cliente/cliente.dto';
import { ClienteResponseDTO } from '../../models/cliente/cliente-response.dto';
import { ClienteService } from '../../services/cliente/cliente.service';

import { ModalCadastro, ModalField } from '../../components/modal-cadastro/modal-cadastro';
import { ModalVisualizacao } from '../../components/modal-visualizacao/modal-visualizacao';
import { ModalEdicao } from '../../components/modal-edicao/modal-edicao';

import { ViaCepService } from '../../services/via-cep/via-cep.service';

@Component({
  selector: 'app-cliente',
  imports: [CommonModule, Menu, Table, TitleFilter, ModalCadastro, ModalVisualizacao, ModalEdicao],
  templateUrl: './cliente.html',
  styleUrl: './cliente.css',
})
export class Cliente implements OnInit {

  modalAdicionarAberto = false;
  modalVisualizacaoAberto = false;
  modalEdicaoAberto = false;

  clientes: ClienteResponseDTO[] = [];
  clienteSelecionado: ClienteResponseDTO | null = null;

  dadosCadastro: Partial<ClienteDTO> = {};

  exclusaoEmAndamento = false;
  exclusaoConcluida = false;
  erroExclusao: string | null = null;

  columns = [
    { title: 'Nome', field: 'nome' },
    { title: 'CPF', field: 'cpf', mask: '000.000.000-00' },
    { title: 'E-mail', field: 'email' },
    { title: 'Telefone', field: 'telefone', mask: '(00) 00000-0000' },
    { title: 'Cidade', field: 'cidade' },
    { title: 'Estado', field: 'estado' }
  ];

  clientFields: ModalField[] = [
    { name: 'cpf', label: 'CPF', type: 'text', required: true, mask: '000.000.000-00' },
    { name: 'dataNasc', label: 'Data de Nascimento', type: 'date' },
    { name: 'nome', label: 'Nome', type: 'text', required: true, colSpan: 2 },
    { name: 'email', label: 'E-mail', type: 'email', required: true, colSpan: 2 },
    { name: 'cep', label: 'CEP', type: 'text', mask: '00000-000' },
    { name: 'telefone', label: 'Telefone', type: 'text', required: true, mask: '(00) 00000-0000' },
    { name: 'logradouro', label: 'Logradouro', type: 'text' },
    { name: 'numero', label: 'Número', type: 'number' },
    { name: 'cidade', label: 'Cidade', type: 'text' },
    { name: 'estado', label: 'Estado', type: 'text' }
  ];

  constructor(private clienteService: ClienteService, private viaCepService: ViaCepService) { }

  ngOnInit(): void {
    this.listarClientes();
  }

  listarClientes(): void {
    this.clienteService.listar().subscribe({
      next: (clientes) => {
        console.log('Clientes recebidos:', clientes);
        this.clientes = clientes;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar clientes:', erro);
      }
    });
  }

  buscarPorNome(nome: string): void {
    if (!nome.trim()) {
      this.listarClientes();
      return;
    }

    this.clienteService.buscarPorNome(nome).subscribe({
      next: (clientes) => {
        console.log('Clientes encontrados:', clientes);
        this.clientes = clientes;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar clientes:', erro);
      }
    });
  }

  buscarPorCpf(cpf: string): void {
    if (!cpf.trim()) {
      this.listarClientes();
      return;
    }

    this.clienteService.buscarPorCpf(cpf).subscribe({
      next: (cliente) => {
        console.log('Cliente encontrado:', cliente);
        this.clientes = [cliente];
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar cliente:', erro);
      }
    });
  }

  buscarPorId(id: number): void {
    this.clienteService.buscarPorId(id).subscribe({
      next: (cliente) => {
        this.clienteSelecionado = cliente;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar cliente:', erro);
      }
    });
  }

  buscarClientes(valor: string): void {
    const busca = valor.trim();

    if (!busca) {
      this.listarClientes();
      return;
    }

    const somenteNumeros = busca.replace(/\D/g, '');

    if (somenteNumeros.length === 11) {
      this.buscarPorCpf(somenteNumeros);
    } else {
      this.buscarPorNome(busca);
    }
  }

  adicionarCliente(cliente: ClienteDTO): void {
    this.clienteService.cadastrar(cliente).subscribe({
      next: (novoCliente) => {
        console.log('Cliente cadastrado:', novoCliente);
        mostrarSucesso('Cliente cadastrado com sucesso.');
        this.fecharModalAdicionarCliente();
        this.listarClientes();
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });
  }

  editarCliente(cliente: ClienteDTO): void {
    if (!this.clienteSelecionado?.idCliente) {
      mostrarErro('Cliente não selecionado para edição.');
      return;
    }

    this.clienteService.atualizar(this.clienteSelecionado.idCliente, cliente).subscribe({
      next: (clienteAtualizado) => {
        console.log('Cliente atualizado:', clienteAtualizado);
        mostrarSucesso('Cliente atualizado com sucesso.');
        this.fecharModalEdicao();
        this.listarClientes();
      },
      error: (erro) => {
        mostrarErro(erro);
      }
    });
  }


  excluirCliente(cliente: ClienteResponseDTO): void {
    if (this.exclusaoEmAndamento) {
      return;
    }

    this.erroExclusao = null;
    this.exclusaoConcluida = false;
    this.exclusaoEmAndamento = true;

    this.clienteService.excluir(cliente.idCliente).subscribe({
      next: () => {
        console.log('Cliente excluído com sucesso.');
        mostrarSucesso('Cliente excluído com sucesso.');

        this.exclusaoEmAndamento = false;
        this.exclusaoConcluida = true;

        this.listarClientes();
      },
      error: (erro) => {
        mostrarErro('Erro ao excluir cliente:', erro);

        this.exclusaoEmAndamento = false;
        this.exclusaoConcluida = false;

        this.erroExclusao =
          erro.error?.message ??
          'Não foi possível excluir o cliente. Verifique se existem agendamentos vinculados.';
      }
    });
  }


  buscarCep(evento: { name: string; value: any }): void {

    if (evento.name !== 'cep') {
      return;
    }

    const cep = String(evento.value).replace(/\D/g, '');

    if (cep.length !== 8) {
      return;
    }

    this.viaCepService.buscarPorCep(cep).subscribe({
      next: (endereco) => {

        if (endereco.erro) {
          mostrarErro('CEP não encontrado.');
          return;
        }

        this.dadosCadastro = {
          ...this.dadosCadastro,
          cep: endereco.cep,
          logradouro: endereco.logradouro,
          cidade: endereco.localidade,
          estado: endereco.uf
        };
      },

      error: (erro) => {
        mostrarErro('Erro ao consultar ViaCEP:', erro);
      }
    });
  }

  abrirModalAdicionarCliente() {
    this.modalAdicionarAberto = true;
  }

  abrirModalVisualizacao(cliente: ClienteResponseDTO) {
    this.clienteSelecionado = cliente;
    this.modalVisualizacaoAberto = true;
  }

  abrirModalEdicao(cliente: ClienteResponseDTO) {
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

  prepararExclusao(): void {
    this.erroExclusao = null;
    this.exclusaoConcluida = false;
  }
}