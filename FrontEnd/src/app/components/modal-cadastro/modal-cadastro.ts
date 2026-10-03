import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ModalCores } from '../modal-cores/modal-cores';

export interface ModalField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'email' | 'select' | 'textarea' | 'color';
  required?: boolean;
  placeholder?: string;
  options?: {
    label: string;
    value: any;
  }[];
  colSpan?: 1 | 2;
}

@Component({
  selector: 'app-modal-cadastro',
  imports: [ReactiveFormsModule, MatIconModule, ModalCores],
  templateUrl: './modal-cadastro.html',
  styleUrl: './modal-cadastro.css',
})
export class ModalCadastro {

  @Input() title = 'Adicionar';
  @Input() icon = 'person';
  @Input() fields: ModalField[] = [];
  @Input() buttonText = 'SALVAR';

  @Output() save = new EventEmitter<any>();
  @Output() close = new EventEmitter<void>();

  form = new FormGroup({});

  campoCorAtual: ModalField | null = null;
  mostrarModalCor = false;

  ngOnInit() {
    this.createForm();
  }

  createForm() {
    this.fields.forEach(field => {
      this.form.addControl(
        field.name,
        new FormControl(
          field.type === 'color' ? '#7FE6E1' : '',
          field.required ? Validators.required : []
        )
      );
    });
  }

  onSave() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.save.emit(this.form.value);
  }

  getFieldClass(field: ModalField) {
    return field.colSpan === 2
      ? 'col-span-2'
      : 'col-span-1';
  }

  fecharModal() {
    this.close.emit();
  }

  getCorSelecionada(field: ModalField): string {
    return this.form.get(field.name)?.value || '#7FE6E1';
  }

  abrirModalCor(field: ModalField) {
    this.campoCorAtual = field;
    this.mostrarModalCor = true;
  }

  fecharModalCor() {
    this.mostrarModalCor = false;
    this.campoCorAtual = null;
  }

  receberCor(cor: string) {
    if (this.campoCorAtual) {
      this.form.get(this.campoCorAtual.name)?.setValue(cor);
    }

    this.fecharModalCor();
  }
}