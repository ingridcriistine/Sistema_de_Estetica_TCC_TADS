import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { LoteEstoque } from '../../../../models/estoque/estoque.dto';

@Component({
  selector: 'app-modal-baixa',
  imports: [ReactiveFormsModule, MatIconModule],
  templateUrl: './modal-baixa.html',
  styleUrl: './modal-baixa.css',
})
export class ModalBaixaEstoque {

  @Input() lote: LoteEstoque | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() confirmar = new EventEmitter<number>();

  form = new FormGroup({
    quantidade: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1)
    ])
  });

  fecharModal() {
    this.close.emit();
  }

  confirmarBaixa() {
    if (this.form.invalid || !this.lote) {
      this.form.markAllAsTouched();
      return;
    }

    const quantidade = Number(this.form.value.quantidade);

    if (quantidade > this.lote.quantidade) {
      this.form.get('quantidade')?.setErrors({
        quantidadeMaiorQueEstoque: true
      });

      return;
    }

    this.confirmar.emit(quantidade);
  }
}