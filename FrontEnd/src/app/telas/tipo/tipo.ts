import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Menu } from '../../components/menu/menu';
import { Table } from '../../components/table/table';
import { TitleFilter } from '../../components/title-filter/title-filter';

import { TipoDTO } from '../../models/tipo/tipo.dto';
import { TipoResponseDTO } from '../../models/tipo/tipo-response.dto';
import { TipoService } from '../../services/tipo/tipo.service';

@Component({
  selector: 'app-tipo',
  imports: [CommonModule, Menu, Table, TitleFilter],
  templateUrl: './tipo.html',
  styleUrl: './tipo.css',
})
export class Tipo implements OnInit {

  tipos: TipoResponseDTO[] = [];

  tipoSelecionado: TipoResponseDTO | null = null;

  columns = [
    { title: 'Descrição', field: 'descricao' },
    { title: 'Cor', field: 'cor' }
  ];

  constructor(private tipoService: TipoService) {}

  ngOnInit(): void {
    this.listarTipos();
  }

  listarTipos(): void {
    this.tipoService.listar().subscribe({
      next: (tipos) => {
        console.log('Tipos recebidos:', tipos);
        this.tipos = tipos;
      },
      error: (erro) => {
        console.error('Erro ao buscar tipos:', erro);
      }
    });
  }

  buscarPorDescricao(descricao: string): void {
    if (!descricao.trim()) {
      this.listarTipos();
      return;
    }

    this.tipoService.buscarPorDescricao(descricao).subscribe({
      next: (tipo) => {
        this.tipos = [tipo];
      },
      error: (erro) => {
        console.error('Erro ao buscar tipo:', erro);
      }
    });
  }

  buscarPorId(id: number): void {
    this.tipoService.buscarPorId(id).subscribe({
      next: (tipo) => {
        this.tipoSelecionado = tipo;
      },
      error: (erro) => {
        console.error('Erro ao buscar tipo:', erro);
      }
    });
  }

  cadastrarTipo(descricao: string, cor: string): void {
    const tipo: TipoDTO = {
      descricao: descricao,
      cor: cor
    };

    this.tipoService.cadastrar(tipo).subscribe({
      next: (novoTipo) => {
        console.log('Tipo cadastrado:', novoTipo);
        this.listarTipos();
      },
      error: (erro) => {
        console.error('Erro ao cadastrar tipo:', erro);
      }
    });
  }

  atualizarTipo(
    id: number,
    descricao: string,
    cor: string
  ): void {
    const tipo: TipoDTO = {
      descricao: descricao,
      cor: cor
    };

    this.tipoService.atualizar(id, tipo).subscribe({
      next: (tipoAtualizado) => {
        console.log('Tipo atualizado:', tipoAtualizado);
        this.listarTipos();
      },
      error: (erro) => {
        console.error('Erro ao atualizar tipo:', erro);
      }
    });
  }

  excluirTipo(id: number): void {
    this.tipoService.excluir(id).subscribe({
      next: () => {
        console.log('Tipo excluído.');
        this.listarTipos();
      },
      error: (erro) => {
        console.error('Erro ao excluir tipo:', erro);
      }
    });
  }
}