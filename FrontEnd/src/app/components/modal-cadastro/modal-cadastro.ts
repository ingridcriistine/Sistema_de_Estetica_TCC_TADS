import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

export interface ModalField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'email' | 'select' | 'textarea';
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
  imports: [ReactiveFormsModule, MatIconModule],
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

  ngOnInit() {
    this.createForm();
  }

  createForm() {
    this.fields.forEach(field => {
      this.form.addControl(
        field.name,
        new FormControl('', field.required ? Validators.required : [])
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

}
