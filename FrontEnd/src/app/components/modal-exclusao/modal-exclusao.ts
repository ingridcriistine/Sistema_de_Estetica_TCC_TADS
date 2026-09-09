import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-modal-exclusao',
  imports: [MatIconModule],
  templateUrl: './modal-exclusao.html',
  styleUrl: './modal-exclusao.css',
})
export class ModalExclusao {
  @Input() isOpen = false;
  @Input() titulo = 'Confirmar Exclusão';
  @Input() mensagem = 'Tem certeza de que deseja excluir este item?';
  @Input() textoBotao = 'Excluir';
  
  @Output() fechar = new EventEmitter<void>();
  @Output() confirmar = new EventEmitter<void>();

  fecharModal() {
    this.fechar.emit();
  }

  confirmarExclusao() {
    this.confirmar.emit();
  }
}
