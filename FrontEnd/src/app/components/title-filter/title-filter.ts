import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

export interface FilterOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-title-filter',
  imports: [MatIconModule],
  templateUrl: './title-filter.html',
  styleUrl: './title-filter.css',
})

export class TitleFilter {
  @Input() titulo: string = '';
  @Input() descricao: string = '';

  @Input() tituloBotao: string = '';
  
  @Input() placeholder: string = '';

  @Input() mostrarFiltro = false;
  @Input() placeholderFiltro = 'Selecione uma opção';
  @Input() opcoesFiltro: FilterOption[] = [];
  @Input() mostrarBotao = true;

  @Output() botaoClick = new EventEmitter<void>();
  @Output() buscaChange = new EventEmitter<string>();
  @Output() filtroChange = new EventEmitter<string>();

  busca = '';
  filtro = '';

  onBuscaChange(event: Event) {
    const input = event.target as HTMLInputElement;

    this.busca = input.value;

    this.buscaChange.emit(this.busca);
  }

  onFiltroChange(event: Event) {
    const select = event.target as HTMLSelectElement;

    this.filtro = select.value;

    this.filtroChange.emit(this.filtro);
  }

  onBotaoClick() {
    this.botaoClick.emit();
  }

}
