import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ModalExclusao } from '../modal-exclusao/modal-exclusao';
import { ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';

export type TableColumnType = 'text' | 'number' | 'color' | 'badge' | 'date' | 'datetime';
export interface TableColumn {
  title: string;
  field: string;
  type?: TableColumnType;
  displayConfig?: {
    labelField?: string;
    colorField?: string;
  };
}

@Component({
  selector: 'app-table',
  imports: [MatIconModule, ModalExclusao, DatePipe],
  templateUrl: './table.html',
  styleUrl: './table.css',
})
export class Table implements AfterViewInit, OnDestroy {

  @Input()
  set itens(value: any[]) {
    this._itens = value ?? [];

    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
  }

  get itens(): any[] {
    return this._itens;
  }

  private _itens: any[] = []; 
   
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

  @ViewChild('tableContainer') tableContainer!: ElementRef<HTMLDivElement>;

  currentPage = 1;
  itemsPerPage = 1;

  modalExclusaoAberto = false;
  itemParaExcluir: any = null;

  private resizeObserver?: ResizeObserver;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    this.calcularItensPorPagina();

    this.resizeObserver = new ResizeObserver(() => {
      this.calcularItensPorPagina();
    });

    this.resizeObserver.observe(this.tableContainer.nativeElement);
  }

  ngOnDestroy() {
    this.resizeObserver?.disconnect();
  }

  get totalPages(): number {
    if (this.itens.length === 0) {
      return 1;
    }

    return Math.ceil(this.itens.length / this.itemsPerPage);
  }

  get paginatedItems(): any[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;

    return this.itens.slice(start, end);
  }

  get hasActions(): boolean {
    return this.actions.view || this.actions.edit || this.actions.delete;
  }

  private calcularItensPorPagina() {
    if (!this.tableContainer?.nativeElement) {
      return;
    }

    const alturaDisponivel = this.tableContainer.nativeElement.clientHeight;

    if (alturaDisponivel <= 0) {
      return;
    }

    const alturaCabecalho = 45;
    const alturaLinha = 55;
    const alturaPaginacao = 55;

    const alturaParaLinhas =
      alturaDisponivel - alturaCabecalho - alturaPaginacao;

    const novaQuantidade = Math.max(
      1,
      Math.floor(alturaParaLinhas / alturaLinha)
    );

    if (novaQuantidade !== this.itemsPerPage) {
      this.itemsPerPage = novaQuantidade;

      const novaTotalPages = this.totalPages;

      if (this.currentPage > novaTotalPages) {
        this.currentPage = novaTotalPages;
      }

      this.cdr.detectChanges();
    }
  }

  paginaAnterior() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  proximaPagina() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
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
    if (this.itemParaExcluir) {
      this.excluir.emit(this.itemParaExcluir);
    }

    this.modalExclusaoAberto = false;
    this.itemParaExcluir = null;
  }
}