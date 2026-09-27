import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Menu } from '../../components/menu/menu';
import { Table } from '../../components/table/table';
import { TitleFilter } from '../../components/title-filter/title-filter';

import { CategoriaDTO } from '../../models/categoria/categoria.dto';
import { CategoriaResponseDTO } from '../../models/categoria/categoria-response.dto';
import { CategoriaService } from '../../services/categoria/categoria.service';

@Component({
    selector: 'app-categoria',
    imports: [CommonModule, Menu, Table, TitleFilter],
    templateUrl: './categoria.html',
    styleUrl: './categoria.css',
})
export class Categoria implements OnInit {

    categorias: CategoriaResponseDTO[] = [];

    categoriaSelecionada: CategoriaResponseDTO | null = null;

    columns = [
        { title: 'Descrição', field: 'descricao' },
        { title: 'Cor', field: 'cor' }
    ];

    constructor(private categoriaService: CategoriaService) { }

    ngOnInit(): void {
        this.listarCategorias();
    }

    listarCategorias(): void {
        this.categoriaService.listar().subscribe({
            next: (categorias) => {
                this.categorias = categorias;
            },
            error: (erro) => {
                console.error('Erro ao buscar categorias:', erro);
            }
        });
    }

    buscarPorDescricao(descricao: string): void {
        if (!descricao.trim()) {
            this.listarCategorias();
            return;
        }

        this.categoriaService.buscarPorDescricao(descricao).subscribe({
            next: (categoria) => {
                this.categorias = [categoria];
            },
            error: (erro) => {
                console.error('Erro ao buscar categoria:', erro);
            }
        });
    }

    buscarPorId(id: number): void {
        this.categoriaService.buscarPorId(id).subscribe({
            next: (categoria) => {
                this.categoriaSelecionada = categoria;
            },
            error: (erro) => {
                console.error('Erro ao buscar categoria:', erro);
            }
        });
    }

    cadastrarCategoria(descricao: string, cor: string): void {
        const categoria: CategoriaDTO = {
            descricao: descricao,
            cor: cor
        };

        this.categoriaService.cadastrar(categoria).subscribe({
            next: (novaCategoria) => {
                console.log('Categoria cadastrada:', novaCategoria);
                this.listarCategorias();
            },
            error: (erro) => {
                console.error('Erro ao cadastrar categoria:', erro);
            }
        });
    }

    atualizarCategoria(id: number, descricao: string, cor: string): void {
        const categoria: CategoriaDTO = {
            descricao: descricao,
            cor: cor
        };

        this.categoriaService.atualizar(id, categoria).subscribe({
            next: (categoriaAtualizada) => {
                console.log('Categoria atualizada:', categoriaAtualizada);
                this.listarCategorias();
            },
            error: (erro) => {
                console.error('Erro ao atualizar categoria:', erro);
            }
        });
    }

    excluirCategoria(id: number): void {
        this.categoriaService.excluir(id).subscribe({
            next: () => {
                console.log('Categoria excluída.');
                this.listarCategorias();
            },
            error: (erro) => {
                console.error('Erro ao excluir categoria:', erro);
            }
        });
    }
}