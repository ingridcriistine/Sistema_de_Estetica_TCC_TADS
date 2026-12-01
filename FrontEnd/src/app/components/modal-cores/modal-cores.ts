import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-modal-cores',
  imports: [FormsModule, MatIconModule],
  templateUrl: './modal-cores.html',
  styleUrl: './modal-cores.css',
})
export class ModalCores {

  @Input() isOpen = false;
  @Input() corSelecionada = '#7FE6E1';

  @Output() fechar = new EventEmitter<void>();
  @Output() confirmar = new EventEmitter<string>();

  paletaCores = [
    // Azuis e cianos
    '#7FE6E1',
    '#A8D8EA',
    '#B8C7E6',
    '#9BB7D4',

    // Verdes
    '#A8D8A8',
    '#9DD9C5',
    '#C8D99E',
    '#B5D8B5',

    // Amarelos
    '#F5D98B',
    '#F9E7C2',
    '#E8D58A',
    '#F3C96B',

    // Laranjas
    '#F6C68B',
    '#F9D5B3',
    '#E8B58D',
    '#F4B183',

    // Rosas
    '#F5AAE1',
    '#F6B6C8',
    '#EFA8B8',
    '#F3C1D5',

    // Roxos
    '#BEA0E6',
    '#D8B4E2',
    '#C7B8E6',
    '#C9A7D8'
  ];

  selecionarCor(cor: string) {
    this.corSelecionada = cor;
  }

  confirmarCor() {
    this.confirmar.emit(this.corSelecionada);
  }

  fecharModal() {
    this.fechar.emit();
  }
}