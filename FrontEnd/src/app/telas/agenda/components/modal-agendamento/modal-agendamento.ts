import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

import { AgendaDTO } from '../../../../models/agenda/agenda.dto';
import { ClienteResponseDTO } from '../../../../models/cliente/cliente-response.dto';

import { ClienteService } from '../../../../services/cliente/cliente.service';

interface Sessao {
  data: string;
  inicio: string;
  fim: string;
}

interface ServicoMock {
  idServico: number;
  nome: string;
  valor: number;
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
export class ModalAgendamento implements OnInit {

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  tipoAgendamento: 'unico' | 'pacote' | null = null;

  abaAtual: 'informacoes' | 'sessoes' = 'informacoes';

  sessoes: Sessao[] = [];

  clientes: ClienteResponseDTO[] = [];

  // servicos: any[] = [];
  servicoSelecionado: ServicoMock | null = null;

  form = new FormGroup({
    idCliente: new FormControl<number | null>(null, Validators.required),
    idServico: new FormControl<number | null>(null, Validators.required),

    descricao: new FormControl('', Validators.required),

    data: new FormControl('', Validators.required),
    horaInicio: new FormControl('', Validators.required),
    horaFim: new FormControl('', Validators.required),

    desconto: new FormControl<number>(0),

    quantidadeSessoes: new FormControl<number | null>(null)
  });

  constructor(
    private clienteService: ClienteService
    // private servicoService: ServicoService
  ) { }

  ngOnInit(): void {
    this.listarClientes();
    // this.listarServicos();
  }

  servicos: ServicoMock[] = [
    {
      idServico: 1,
      nome: 'Massagem',
      valor: 80
    },
    {
      idServico: 2,
      nome: 'Botox',
      valor: 100
    },
    {
      idServico: 3,
      nome: 'Limpeza de pele',
      valor: 120
    }
  ];

  listarClientes(): void {
    this.clienteService.listar().subscribe({
      next: (clientes) => {
        console.log('Clientes recebidos:', clientes);
        this.clientes = clientes;
      },
      error: (erro) => {
        console.error('Erro ao buscar clientes:', erro);
      }
    });
  }

  // listarServicos(): void {
  //   this.servicoService.listar().subscribe({
  //     next: (servicos) => {
  //       console.log('Serviços recebidos:', servicos);
  //       this.servicos = servicos;
  //     },
  //     error: (erro) => {
  //       console.error('Erro ao buscar serviços:', erro);
  //     }
  //   });
  // }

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

  alterarServico(): void {
    const idServico = this.form.get('idServico')?.value;

    if (!idServico) {
      this.servicoSelecionado = null;
      return;
    }

    this.servicoSelecionado =
      this.servicos.find(servico => servico.idServico === idServico) ?? null;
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

    if (!this.tipoAgendamento) {
      console.error('Selecione o tipo de agendamento.');
      return;
    }

    const valores = this.form.getRawValue();

    const agendamento: AgendaDTO = {
      data: valores.data!,
      horaInicio: valores.horaInicio!,
      horaFim: valores.horaFim!,
      descricao: valores.descricao ?? '',
      desconto: valores.desconto ?? 0,
      idCliente: valores.idCliente!,
      idServico: valores.idServico!,
      pago: false,
      finalizado: false
    };

    console.log('AgendaDTO enviado:', agendamento);

    this.save.emit(agendamento);
  }

  fechar() {
    this.close.emit();
  }
}