import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ModalField } from '../modal-cadastro/modal-cadastro';

@Component({
  selector: 'app-modal-edicao',
  imports: [
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './modal-edicao.html',
  styleUrl: './modal-edicao.css',
})

export class ModalEdicao {

  @Input() title = 'Editar';
  @Input() icon = 'person';
  @Input() fields: ModalField[] = [];
  @Input() item: any = {};
  @Input() buttonText = 'EDITAR';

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
        new FormControl(
          this.item[field.name] ?? '',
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

    this.save.emit({
      ...this.item,
      ...this.form.getRawValue()
    });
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