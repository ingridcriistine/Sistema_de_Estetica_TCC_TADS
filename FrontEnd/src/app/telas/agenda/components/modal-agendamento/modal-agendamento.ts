import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

import { AgendaDTO } from '../../../../models/agenda/agenda.dto';
import { ClienteResponseDTO } from '../../../../models/cliente/cliente-response.dto';
import { ServicoResponseDTO } from '../../../../models/servico/servico-response.dto';
import { ServicoDTO } from '../../../../models/servico/servico.dto';

import { ClienteService } from '../../../../services/cliente/cliente.service';
import { ServicoService } from '../../../../services/servico/servico.service';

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
export class ModalAgendamento implements OnInit {

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  tipoAgendamento: 'unico' | 'pacote' | null = null;

  abaAtual: 'informacoes' | 'sessoes' = 'informacoes';

  sessoes: Sessao[] = [];

  clientes: ClienteResponseDTO[] = [];

  servicos: ServicoResponseDTO[] = [];
  servicoSelecionado: ServicoResponseDTO | null = null;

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
    private clienteService: ClienteService,
    private servicoService: ServicoService
  ) { }

  ngOnInit(): void {
    const inicio = this.proximoHorario();
    const [hora, minuto] = inicio.split(':').map(Number);
    const fim = new Date();
    fim.setHours(hora, minuto + 60, 0, 0);

    const horaFim =
      `${String(fim.getHours()).padStart(2, '0')}:${String(fim.getMinutes()).padStart(2, '0')}`;

    this.form.patchValue({
      data: this.dataAtual(),
      horaInicio: inicio,
      horaFim
    });

    this.listarClientes();
    this.listarServicos();
  }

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

  listarServicos(): void {
    this.servicoService.listar().subscribe({
      next: (servicos) => {
        console.log('Serviços recebidos:', servicos);
        this.servicos = servicos;

        this.atualizarServicoSelecionado();
      },
      error: (erro) => {
        console.error('Erro ao buscar serviços:', erro);
      }
    });
  }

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

  atualizarServicoSelecionado(): void {
    const idServico = this.form.controls.idServico.value;

    if (!idServico) {
      this.servicoSelecionado = null;
      return;
    }

    this.servicoSelecionado =
      this.servicos.find(
        servico => servico.idServico === idServico
      ) ?? null;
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


  campoInvalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!control && control.invalid && control.touched;
  }

  classeCampo(campo: string): string {
    return this.campoInvalido(campo)
      ? 'border-red-500 focus:border-red-500'
      : 'border-gray-300 focus:border-gray-500';
  }

  mensagemErro(campo: string): string {
    const control = this.form.get(campo);

    if (control?.hasError('required')) {
      return 'Este campo é obrigatório.';
    }

    return '';
  }

  private dataAtual(): string {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, '0');
    const dia = String(agora.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }

  private proximoHorario(): string {
    const agora = new Date();
    agora.setMinutes(Math.ceil(agora.getMinutes() / 30) * 30, 0, 0);

    return `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;
  }

}