import { Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export interface TableColumn {
  title: string;
  field: string;
}

@Component({
  selector: 'app-table',
  imports: [MatIconModule],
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

  currentPage = 1;
  itemsPerPage = 5;
  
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
  }

  editarItem(item: any) {
  }

  excluirItem(item: any) {
  }
}
