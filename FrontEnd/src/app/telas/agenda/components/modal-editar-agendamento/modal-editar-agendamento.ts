import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Agendamento } from '../../models/agendamento';

@Component({
  selector: 'app-modal-editar-agendamento',
  standalone: true,
  imports: [ReactiveFormsModule, MatIconModule],
  templateUrl: './modal-editar-agendamento.html',
  styleUrl: './modal-editar-agendamento.css'
})
export class ModalEditarAgendamento implements OnChanges {

  @Input() agendamento: Agendamento | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<Agendamento>();
  @Output() delete = new EventEmitter<Agendamento>();

  form = new FormGroup({
    cliente: new FormControl('', Validators.required),
    procedimento: new FormControl('', Validators.required),
    descricao: new FormControl('', Validators.required),
    inicio: new FormControl('', Validators.required),
    fim: new FormControl('', Validators.required),
    data: new FormControl('', Validators.required),
    pago: new FormControl(false),
    finalizado: new FormControl(false)
  });

  clientes = [
    { value: 'Maria Silva', label: 'Maria Silva' },
    { value: 'Ana Souza', label: 'Ana Souza' },
    { value: 'Juliana Costa', label: 'Juliana Costa' }
  ];

  procedimentos = [
    { value: 'Botox', label: 'Botox' },
    { value: 'Massagem', label: 'Massagem' },
    { value: 'Limpeza de pele', label: 'Limpeza de pele' },
    { value: 'Design de sobrancelhas', label: 'Design de sobrancelhas' }
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['agendamento'] && this.agendamento) {
      this.preencherFormulario();
    }
  }

  preencherFormulario(): void {
    if (!this.agendamento) {
      return;
    }

    this.form.patchValue({
      cliente: this.agendamento.cliente,
      procedimento: this.agendamento.procedimento || this.agendamento.titulo,
      descricao: this.agendamento.descricao,
      inicio: this.agendamento.inicio,
      fim: this.agendamento.fim,
      data: this.formatarDataParaInput(this.agendamento.data),
      pago: this.agendamento.pago ?? false,
      finalizado: this.agendamento.finalizado ?? false
    });
  }

  salvar(): void {
    if (this.form.invalid || !this.agendamento) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const agendamentoAtualizado: Agendamento = {
      ...this.agendamento,
      cliente: value.cliente || '',
      procedimento: value.procedimento || '',
      titulo: value.procedimento || '',
      inicio: value.inicio || '',
      fim: value.fim || '',
      data: value.data ? new Date(`${value.data}T00:00:00`) : this.agendamento.data,
      pago: value.pago ?? false,
      finalizado: value.finalizado ?? false
    };

    this.save.emit(agendamentoAtualizado);
  }

  excluir(): void {
    if (this.agendamento) {
      this.delete.emit(this.agendamento);
    }
  }

  alternarStatus(status: 'pago' | 'finalizado'): void {
    const control = this.form.controls[status];

    control.setValue(!control.value);
  }

  fechar(): void {
    this.close.emit();
  }

  private formatarDataParaInput(data: Date | string): string {
    const dataObj = data instanceof Date ? data : new Date(data);

    if (isNaN(dataObj.getTime())) {
      return '';
    }

    const ano = dataObj.getFullYear();
    const mes = String(dataObj.getMonth() + 1).padStart(2, '0');
    const dia = String(dataObj.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }
}