
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-modal-exclusao',
  imports: [MatIconModule, CommonModule ],
  templateUrl: './modal-exclusao.html',
  styleUrl: './modal-exclusao.css',
})
export class ModalExclusao {
  @Input() isOpen = false;
  @Input() titulo = 'Confirmar Exclusão';
  @Input() mensagem = 'Tem certeza de que deseja excluir este item?';
  @Input() textoBotao = 'Excluir';
  @Input() mostrarOpcoesPacote = false;
  @Input() detalhes: { label: string; valor: string }[] = [];

  @Input() bloquearExclusao = false;
  @Input() bloquearExclusaoPacote = false;
  @Input() motivoBloqueio = '';
  @Input() motivoBloqueioPacote = '';
  @Input() erroExclusao: string | null = null;
  @Input() desabilitarConfirmacao = false;

  @Output() fechar = new EventEmitter<void>();
  @Output() confirmar = new EventEmitter<void>();
  @Output() confirmarPacote = new EventEmitter<void>();

  fecharModal(): void {
    this.fechar.emit();
  }

  confirmarExclusao(): void {
    if (this.bloquearExclusao || this.desabilitarConfirmacao) return;
    this.confirmar.emit();
  }

  confirmarExclusaoPacote(): void {
    if (this.bloquearExclusaoPacote) return;
    this.confirmarPacote.emit();
  }
}
