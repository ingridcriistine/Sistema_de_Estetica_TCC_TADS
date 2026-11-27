
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';
import { ModalCores } from '../modal-cores/modal-cores';
import { SelectPesquisa } from '../select-pesquisa/select-pesquisa';
import { ViaCepService } from '../../services/via-cep/via-cep.service';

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
  readonly?: boolean;
  mask?: string;
  prefix?: string;
  thousandSeparator?: string;
  decimalMarker?: '.' | ',' | ['.', ','];
}

@Component({
  selector: 'app-modal-cadastro',
  imports: [ReactiveFormsModule, MatIconModule, NgxMaskDirective, ModalCores, SelectPesquisa],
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

  mensagemCep = '';

  constructor(private viaCepService: ViaCepService) {}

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

  buscarCep() {
    const cep = String(this.form.get('cep')?.value ?? '')
      .replace(/\D/g, '');

    if (cep.length !== 8) {
      this.mensagemCep = 'Informe um CEP com 8 números.';
      return;
    }

    this.mensagemCep = '';

    this.viaCepService.buscarPorCep(cep).subscribe({
      next: (endereco) => {
        this.form.patchValue({
          logradouro: endereco.logradouro || '',
          cidade: endereco.localidade || '',
          estado: endereco.uf || ''
        });

        this.mensagemCep = '';
      },
      error: () => {
        this.mensagemCep = 'Não foi possível localizar o CEP.';
      }
    });
  }

  aoSairDoCampo(field: ModalField) {
    if (field.name !== 'cep') {
      return;
    }

    const cep = String(this.form.get('cep')?.value ?? '').replace(/\D/g, '');

    // Se o CEP foi apagado, limpa os campos de endereço
    if (!cep) {
      this.form.patchValue({
        logradouro: '',
        cidade: '',
        estado: ''
      });

      this.mensagemCep = '';
      return;
    }
    this.buscarCep();
  }

  aoDigitarCampo(field: ModalField) {
    if (field.name !== 'cep') {
      return;
    }

    const cep = String(this.form.get('cep')?.value ?? '').replace(/\D/g, '');

    if (!cep) {
      this.form.patchValue({
        logradouro: '',
        cidade: '',
        estado: ''
      });

      this.mensagemCep = '';
    }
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
