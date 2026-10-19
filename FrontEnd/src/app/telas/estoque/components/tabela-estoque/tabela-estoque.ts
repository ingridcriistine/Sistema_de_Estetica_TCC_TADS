import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ModalExclusao } from '../../../../components/modal-exclusao/modal-exclusao';
import { ItemEstoque, LoteEstoque } from '../../../../models/estoque/estoque.dto';

@Component({
  selector: 'app-tabela-estoque',
  imports: [MatIconModule, ModalExclusao],
  templateUrl: './tabela-estoque.html',
  styleUrl: './tabela-estoque.css',
})
export class TabelaEstoque {

  @Input() itens: ItemEstoque[] = [];

  @Output() darBaixa = new EventEmitter<LoteEstoque>();
  @Output() editar = new EventEmitter<LoteEstoque>();
  @Output() excluir = new EventEmitter<LoteEstoque>();

  itemExpandidoId: number | null = null;

  modalExclusaoAberto = false;
  loteParaExcluir: LoteEstoque | null = null;

  alternarExpansao(item: ItemEstoque) {
    this.itemExpandidoId =
      this.itemExpandidoId === item.id ? null : item.id;
  }

  estaExpandido(item: ItemEstoque): boolean {
    return this.itemExpandidoId === item.id;
  }

  darBaixaItem(lote: LoteEstoque) {
    this.darBaixa.emit(lote);
  }

  editarItem(lote: LoteEstoque) {
    this.editar.emit(lote);
  }

  excluirItem(lote: LoteEstoque) {
    this.loteParaExcluir = lote;
    this.modalExclusaoAberto = true;
  }

  fecharModalExclusao() {
    this.modalExclusaoAberto = false;
    this.loteParaExcluir = null;
  }

  confirmarExclusao() {
    if (!this.loteParaExcluir) {
      return;
    }

    this.excluir.emit(this.loteParaExcluir);

    this.modalExclusaoAberto = false;
    this.loteParaExcluir = null;
  }
}