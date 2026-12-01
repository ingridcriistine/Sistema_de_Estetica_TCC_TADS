import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';
import { ModalField } from '../modal-cadastro/modal-cadastro';

@Component({
  selector: 'app-modal-visualizacao',
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    NgxMaskDirective
  ],
  templateUrl: './modal-visualizacao.html',
  styleUrl: './modal-visualizacao.css',
})

export class ModalVisualizacao {

  @Input() title = 'Visualizar';
  @Input() icon = 'person';
  @Input() fields: ModalField[] = [];
  @Input() item: any = {};

  @Output() close = new EventEmitter<void>();

  form = new FormGroup({});

  ngOnInit() {
    this.createForm();
  }

  createForm() {
    this.fields.forEach(field => {
      this.form.addControl(
        field.name,
        new FormControl({
          value: this.item[field.name] ?? '',
          disabled: true
        })
      );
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