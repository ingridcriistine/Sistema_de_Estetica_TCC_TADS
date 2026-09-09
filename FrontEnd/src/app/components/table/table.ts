import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ModalExclusao } from '../modal-exclusao/modal-exclusao';

export interface TableColumn {
  title: string;
  field: string;
}

@Component({
  selector: 'app-table',
  imports: [MatIconModule, ModalExclusao],
  templateUrl: './table.html',
  styleUrl: './table.css',
})

export class Table {

  @Input() itens: any[] = [];
  @Input() columns: TableColumn[] = [];

  @Input() actions = {
    view: false,
    edit: false,
    delete: false
  };

  @Input() tituloExclusao = 'Confirmar Exclusão';
  @Input() mensagemExclusao = 'Tem certeza de que deseja excluir este item?';
  @Input() textoBotaoExclusao = 'Excluir';

  @Output() visualizar = new EventEmitter<any>();
  @Output() editar = new EventEmitter<any>();
  @Output() excluir = new EventEmitter<any>();

  currentPage = 1;
  itemsPerPage = 4;

  modalExclusaoAberto = false;
  itemParaExcluir: any = null;

  get totalPages() {
    return Math.ceil(this.itens.length / this.itemsPerPage);
  }

  get paginatedItems() {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;

    return this.itens.slice(start, end);
  }

  get hasActions() {
    return this.actions.view || this.actions.edit || this.actions.delete;
  }

  visualizarItem(item: any) {
    this.visualizar.emit(item);
  }

  editarItem(item: any) {
    this.editar.emit(item);
  }

  excluirItem(item: any) {
    this.itemParaExcluir = item;
    this.modalExclusaoAberto = true;
  }

  fecharModalExclusao() {
    this.modalExclusaoAberto = false;
    this.itemParaExcluir = null;
  }

  confirmarExclusao() {
    this.excluir.emit(this.itemParaExcluir);

    this.modalExclusaoAberto = false;
    this.itemParaExcluir = null;
  }

}
