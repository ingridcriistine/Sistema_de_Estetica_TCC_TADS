import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ModalExclusao } from '../modal-exclusao/modal-exclusao';
import { ChangeDetectorRef } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { NgxMaskPipe } from 'ngx-mask';

export type TableColumnType = 'text' | 'number' | 'color' | 'badge' | 'currency' | 'date' | 'datetime' | 'boolean';

export interface TableColumn {
  title: string;
  field: string;
  type?: TableColumnType;
  sortable?: boolean;
  mask?: string;
  displayConfig?: {
    labelField?: string;
    colorField?: string;
  };
}

@Component({
  selector: 'app-table',
  imports: [MatIconModule, ModalExclusao, CurrencyPipe, DatePipe, NgxMaskPipe],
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

  @Input() sortField: string | null = null;
  @Input() sortDirection: 'asc' | 'desc' = 'desc';
  @Input() tituloExclusao = 'Confirmar Exclusão';
  @Input() mensagemExclusao = 'Tem certeza de que deseja excluir este item?';
  @Input() textoBotaoExclusao = 'Excluir';

  @Input() aguardarResultadoExclusao = false;
  @Input() exclusaoEmAndamento = false;
  @Input() exclusaoConcluida = false;
  @Input() erroExclusao: string | null = null;

  @Output() visualizar = new EventEmitter<any>();
  @Output() editar = new EventEmitter<any>();
  @Output() excluir = new EventEmitter<any>();
  @Output() ordenar = new EventEmitter<string>();
  @Output() abrirExclusao = new EventEmitter<any>();

  @ViewChild('tableContainer') tableContainer!: ElementRef<HTMLDivElement>;

  currentPage = 1;
  itemsPerPage = 1;

  modalExclusaoAberto = false;
  itemParaExcluir: any = null;

  private resizeObserver?: ResizeObserver;

  constructor(private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['exclusaoConcluida'] &&
      this.exclusaoConcluida &&
      this.aguardarResultadoExclusao
    ) {
      this.fecharModalExclusao();
    }
  }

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

  get sortedItems(): any[] {
    if (!this.sortField) {
      return this.itens;
    }

    return [...this.itens].sort((a, b) => {
      const valorA = a[this.sortField!];
      const valorB = b[this.sortField!];

      let comparacao = 0;

      if (valorA == null || valorB == null) {
        comparacao = valorA == null
          ? (valorB == null ? 0 : -1)
          : 1;
      } else if (
        typeof valorA === 'number' &&
        typeof valorB === 'number'
      ) {
        comparacao = valorA - valorB;
      } else if (
        this.columns.find(c => c.field === this.sortField)?.type === 'date' ||
        this.columns.find(c => c.field === this.sortField)?.type === 'datetime'
      ) {
        comparacao =
          new Date(valorA).getTime() - new Date(valorB).getTime();
      } else {
        comparacao = String(valorA).localeCompare(String(valorB), 'pt-BR');
      }

      return this.sortDirection === 'asc'
        ? comparacao
        : -comparacao;
    });
  }

  get paginatedItems(): any[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;

    return this.sortedItems.slice(start, end);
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

  excluirItem(item: any): void {
    this.itemParaExcluir = item;
    this.modalExclusaoAberto = true;
    this.abrirExclusao.emit(item);
  }

  fecharModalExclusao(): void {
    if (this.exclusaoEmAndamento) {
      return;
    }

    this.modalExclusaoAberto = false;
    this.itemParaExcluir = null;
  }

  confirmarExclusao(): void {
    if (!this.itemParaExcluir || this.exclusaoEmAndamento) {
      return;
    }

    this.excluir.emit(this.itemParaExcluir);

    if (!this.aguardarResultadoExclusao) {
      this.modalExclusaoAberto = false;
      this.itemParaExcluir = null;
    }
  }

  ordenarPor(column: TableColumn): void {
    if (!column.sortable) {
      return;
    }

    if (this.sortField === column.field) {
      this.sortDirection =
        this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = column.field;
      this.sortDirection = 'desc';
    }

    this.currentPage = 1;
  }
}