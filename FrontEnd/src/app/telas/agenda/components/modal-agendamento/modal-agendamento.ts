import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

interface Sessao {
  data: string;
  inicio: string;
  fim: string;
}

@Component({
  selector: 'app-modal-agendamento',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule
  ],
  templateUrl: './modal-agendamento.html',
  styleUrl: './modal-agendamento.css'
})
export class ModalAgendamento {

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  tipoAgendamento: 'unico' | 'pacote' | null = null;

  abaAtual: 'informacoes' | 'sessoes' = 'informacoes';

  sessoes: Sessao[] = [];

  form = new FormGroup({
    cliente: new FormControl('', Validators.required),
    servico: new FormControl('', Validators.required),
    descricao: new FormControl(''),
    quantidadeSessoes: new FormControl<number | null>(null)
  });

  clientes = [
    {
      value: 'Maria Silva',
      label: 'Maria Silva'
    },
    {
      value: 'Ana Souza',
      label: 'Ana Souza'
    },
    {
      value: 'Juliana Costa',
      label: 'Juliana Costa'
    }
  ];

  servicos = [
    {
      value: 'Massagem',
      label: 'Massagem'
    },
    {
      value: 'Botox',
      label: 'Botox'
    },
    {
      value: 'Limpeza de pele',
      label: 'Limpeza de pele'
    }
  ];

  selecionarAgendamentoUnico() {
    this.tipoAgendamento = 'unico';
    this.abaAtual = 'informacoes';
    this.sessoes = [];
  }

  selecionarPacoteSessoes() {
    this.tipoAgendamento = 'pacote';
    this.abaAtual = 'informacoes';
    this.atualizarSessoes();
  }

  alterarQuantidadeSessoes(event: Event) {
    const input = event.target as HTMLInputElement;
    const quantidade = Number(input.value);

    this.form.patchValue({
      quantidadeSessoes: quantidade || null
    });

    this.criarSessoes(quantidade);
  }

  atualizarSessoes() {
    const quantidade = this.form.get('quantidadeSessoes')?.value;

    if (quantidade) {
      this.criarSessoes(quantidade);
    }
  }

  criarSessoes(quantidade: number) {
    if (!quantidade || quantidade < 1) {
      this.sessoes = [];
      return;
    }

    const sessoesAtuais = this.sessoes;

    this.sessoes = Array.from(
      { length: quantidade },
      (_, index) => ({
        data: sessoesAtuais[index]?.data || '',
        inicio: sessoesAtuais[index]?.inicio || '',
        fim: sessoesAtuais[index]?.fim || ''
      })
    );
  }

  alterarSessao(
    index: number,
    campo: 'data' | 'inicio' | 'fim',
    event: Event
  ) {
    const input = event.target as HTMLInputElement;

    this.sessoes[index][campo] = input.value;
  }

  selecionarAba(aba: 'informacoes' | 'sessoes') {
    if (aba === 'sessoes' && this.tipoAgendamento !== 'pacote') {
      return;
    }

    this.abaAtual = aba;
  }

  salvar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dados = {
      ...this.form.getRawValue(),
      tipoAgendamento: this.tipoAgendamento,
      sessoes: this.tipoAgendamento === 'pacote'
        ? this.sessoes
        : []
    };

    this.save.emit(dados);
  }

  fechar() {
    this.close.emit();
  }
}