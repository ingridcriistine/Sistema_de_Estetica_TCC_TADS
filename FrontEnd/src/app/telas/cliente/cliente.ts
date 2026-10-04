import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Menu } from '../../components/menu/menu';
import { Table } from '../../components/table/table';
import { TitleFilter } from '../../components/title-filter/title-filter';

import { ClienteDTO } from '../../models/cliente/cliente.dto';
import { ClienteResponseDTO } from '../../models/cliente/cliente-response.dto';
import { ClienteService } from '../../services/cliente/cliente.service';

@Component({
  selector: 'app-cliente',
  imports: [CommonModule, Menu, Table, TitleFilter],
  templateUrl: './cliente.html',
  styleUrl: './cliente.css',
})
export class Cliente implements OnInit {

  clientes: ClienteResponseDTO[] = [];

  clienteSelecionado: ClienteResponseDTO | null = null;

  columns = [
    { title: 'Nome', field: 'nome' },
    { title: 'CPF', field: 'cpf' },
    { title: 'Telefone', field: 'telefone' },
    { title: 'Cidade', field: 'cidade' },
    { title: 'Estado', field: 'estado' }
  ];

  constructor(private clienteService: ClienteService) {}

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
        console.error('Erro ao buscar clientes:', erro);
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
        console.error('Erro ao buscar clientes:', erro);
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
        console.error('Erro ao buscar cliente:', erro);
      }
    });
  }

  buscarPorId(id: number): void {
    this.clienteService.buscarPorId(id).subscribe({
      next: (cliente) => {
        this.clienteSelecionado = cliente;
      },
      error: (erro) => {
        console.error('Erro ao buscar cliente:', erro);
      }
    });
  }

  cadastrarCliente(cliente: ClienteDTO): void {
    this.clienteService.cadastrar(cliente).subscribe({
      next: (novoCliente) => {
        console.log('Cliente cadastrado:', novoCliente);
        this.listarClientes();
      },
      error: (erro) => {
        console.error('Erro ao cadastrar cliente:', erro);
      }
    });
  }

  atualizarCliente(
    id: number,
    cliente: ClienteDTO
  ): void {
    this.clienteService.atualizar(id, cliente).subscribe({
      next: (clienteAtualizado) => {
        console.log('Cliente atualizado:', clienteAtualizado);
        this.listarClientes();
      },
      error: (erro) => {
        console.error('Erro ao atualizar cliente:', erro);
      }
    });
  }

  excluirCliente(id: number): void {
    this.clienteService.excluir(id).subscribe({
      next: () => {
        console.log('Cliente excluído.');
        this.listarClientes();
      },
      error: (erro) => {
        console.error('Erro ao excluir cliente:', erro);
      }
    });
  }
}