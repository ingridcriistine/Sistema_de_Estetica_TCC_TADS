import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';
import { ModalField } from '../modal-cadastro/modal-cadastro';
import { ModalCores } from '../modal-cores/modal-cores';
import { SelectPesquisa } from '../select-pesquisa/select-pesquisa';

@Component({
  selector: 'app-modal-edicao',
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    NgxMaskDirective,
    ModalCores,
    SelectPesquisa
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

  campoCorAtual: ModalField | null = null;
  mostrarModalCor = false;

  form = new FormGroup({});

  valoresOriginais: Record<string, any> = {};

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

    this.valoresOriginais = this.form.getRawValue() as Record<string, any>;
  }

  get houveAlteracao(): boolean {
    const valoresAtuais = this.form.getRawValue() as Record<string, any>;

    return this.fields.some(field => {
      const valorAtual = valoresAtuais[field.name];
      const valorOriginal = this.valoresOriginais[field.name];

      if (field.type === 'number') {
        return Number(valorAtual || 0) !== Number(valorOriginal || 0);
      }

      return String(valorAtual ?? '') !== String(valorOriginal ?? '');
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