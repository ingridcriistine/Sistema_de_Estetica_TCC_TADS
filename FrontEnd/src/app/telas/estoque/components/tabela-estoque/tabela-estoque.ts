import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ModalExclusao } from '../../../../components/modal-exclusao/modal-exclusao';
import { EstoqueResponseDTO, EstoqueResumoResponseDTO } from '../../../../models/estoque/estoque.response.dto';
import { ProdutoResponseDTO } from '../../../../models/produto/produto.response.dto';
import { DatePipe, NgClass } from '@angular/common';
import { avaliarDataValidade } from '../../../../utils/alertas-estoque';

@Component({
  selector: 'app-tabela-estoque',
  imports: [MatIconModule, ModalExclusao, DatePipe, NgClass],
  templateUrl: './tabela-estoque.html',
  styleUrl: './tabela-estoque.css',
})
export class TabelaEstoque {

  @Input() itens: EstoqueResumoResponseDTO[] = [];
  @Input() entradas: EstoqueResponseDTO[] = [];
  @Input() produtos: ProdutoResponseDTO[] = [];

  @Output() expandir = new EventEmitter<number>();
  @Output() darBaixa = new EventEmitter<EstoqueResponseDTO>();
  @Output() editar = new EventEmitter<EstoqueResponseDTO>();
  @Output() excluir = new EventEmitter<EstoqueResponseDTO>();

  itemExpandidoId: number | null = null;

  modalExclusaoAberto = false;
  loteParaExcluir: EstoqueResponseDTO | null = null;

  alternarExpansao(item: EstoqueResumoResponseDTO): void {
    if (this.itemExpandidoId === item.idProduto) {
      this.itemExpandidoId = null;
      return;
    }

    this.itemExpandidoId = item.idProduto;
    this.expandir.emit(item.idProduto);
  }

  estaExpandido(item: EstoqueResumoResponseDTO): boolean {
    return this.itemExpandidoId === item.idProduto;
  }

  darBaixaItem(entrada: EstoqueResponseDTO): void {
    this.darBaixa.emit(entrada);
  }

  editarItem(entrada: EstoqueResponseDTO): void {
    this.editar.emit(entrada);
  }

  excluirItem(entrada: EstoqueResponseDTO): void {
    this.loteParaExcluir = entrada;
    this.modalExclusaoAberto = true;
  }

  fecharModalExclusao(): void {
    this.modalExclusaoAberto = false;
    this.loteParaExcluir = null;
  }

  confirmarExclusao(): void {
    if (!this.loteParaExcluir) {
      return;
    }

    this.excluir.emit(this.loteParaExcluir);

    this.modalExclusaoAberto = false;
    this.loteParaExcluir = null;
  }

  obterCorTipo(idProduto: number): string {
    return this.produtos.find(
      produto => produto.idProduto === idProduto
    )?.corTipo ?? '';
  }

  classeValidade(item: EstoqueResumoResponseDTO): string {
    const status = avaliarDataValidade(item.proximoVencimento);

    if (status === 'vencido') {
      return 'bg-red-100 text-red-700';
    }

    if (status === 'proximo') {
      return 'bg-yellow-200 text-yellow-800';
    }

    return 'bg-gray-100 text-gray-600';
  }
}