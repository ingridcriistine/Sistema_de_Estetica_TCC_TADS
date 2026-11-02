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
import { AgendaPacoteDTO } from '../../../../models/agenda/agenda-pacote.dto';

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
  @Output() save = new EventEmitter<
    | { tipo: 'unico'; dados: AgendaDTO }
    | { tipo: 'pacote'; dados: AgendaPacoteDTO }
  >();

  tipoAgendamento: 'unico' | 'pacote' | null = null;
  abaAtual: 'informacoes' | 'sessoes' = 'informacoes';

  sessoes: Sessao[] = [];
  clientes: ClienteResponseDTO[] = [];
  servicos: ServicoResponseDTO[] = [];
  servicoSelecionado: ServicoResponseDTO | null = null;

  tentouSalvar = false;

  form = new FormGroup({
    idCliente: new FormControl<number | null>(null, Validators.required),
    idServico: new FormControl<number | null>(null, Validators.required),

    descricao: new FormControl('', Validators.required),

    data: new FormControl('', Validators.required),
    horaInicio: new FormControl('', Validators.required),
    horaFim: new FormControl('', Validators.required),

    desconto: new FormControl<number>(0),

    quantidadeSessoes: new FormControl<number | null>(null, [Validators.required, Validators.min(1)])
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

  alterarQuantidadeSessoes(event: Event): void {
    const input = event.target as HTMLInputElement;
    const quantidade = input.value === '' ? null : Number(input.value);

    this.form.controls.quantidadeSessoes.setValue(quantidade);
    this.form.controls.quantidadeSessoes.markAsTouched();

    this.criarSessoes(quantidade ?? 0);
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

  alterarSessao(index: number, campo: 'data' | 'inicio' | 'fim', event: Event): void {
    const input = event.target as HTMLInputElement;
    this.sessoes[index][campo] = input.value;
  }

  selecionarAba(aba: 'informacoes' | 'sessoes') {
    if (aba === 'sessoes' && this.tipoAgendamento !== 'pacote') {
      return;
    }

    this.abaAtual = aba;
  }

  salvar(): void {
    this.tentouSalvar = true;

    if (this.form.invalid) {
      this.form.markAllAsTouched();

      if (this.tipoAgendamento === 'pacote') {
        this.abaAtual = 'informacoes';
      }

      return;
    }

    if (!this.tipoAgendamento) {
      return;
    }

    if (this.tipoAgendamento === 'pacote' && !this.validarSessoes()) {
      this.abaAtual = 'sessoes';
      return;
    }

    const valores = this.form.getRawValue();

    if (this.tipoAgendamento === 'unico') {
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

      this.save.emit({
        tipo: 'unico',
        dados: agendamento
      });

      return;
    }

    if (this.tipoAgendamento === 'pacote') {
      if (this.sessoes.length === 0) {
        console.error('Adicione pelo menos uma sessão.');
        return;
      }

      const sessoesValidas = this.sessoes.every(sessao =>
        !!sessao.data && !!sessao.inicio && !!sessao.fim
      );

      if (!sessoesValidas) {
        console.error('Preencha a data e os horários de todas as sessões.');
        return;
      }

      const pacote: AgendaPacoteDTO = {
        descricao: valores.descricao ?? '',
        desconto: valores.desconto ?? 0,
        idCliente: valores.idCliente!,
        idServico: valores.idServico!,
        sessoes: this.sessoes.map(sessao => ({
          data: sessao.data,
          horaInicio: sessao.inicio,
          horaFim: sessao.fim
        }))
      };

      this.save.emit({
        tipo: 'pacote',
        dados: pacote
      });
    }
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

  sessaoCampoInvalido(
    index: number,
    campo: 'data' | 'inicio' | 'fim'
  ): boolean {
    if (!this.tentouSalvar) {
      return false;
    }

    const sessao = this.sessoes[index];

    if (!sessao) {
      return false;
    }

    if (!sessao[campo]) {
      return true;
    }

    if (
      (campo === 'inicio' || campo === 'fim') &&
      sessao.inicio &&
      sessao.fim &&
      sessao.inicio >= sessao.fim
    ) {
      return true;
    }

    return false;
  }

  mensagemErroSessao(
    index: number,
    campo: 'data' | 'inicio' | 'fim'
  ): string {
    const sessao = this.sessoes[index];

    if (!sessao) {
      return '';
    }

    if (!sessao[campo]) {
      return 'Este campo é obrigatório.';
    }

    if (
      (campo === 'inicio' || campo === 'fim') &&
      sessao.inicio &&
      sessao.fim &&
      sessao.inicio >= sessao.fim
    ) {
      return 'O horário de fim deve ser posterior ao início.';
    }

    return '';
  }

  validarSessoes(): boolean {
    if (this.sessoes.length === 0) {
      return false;
    }

    return this.sessoes.every(sessao =>
      !!sessao.data &&
      !!sessao.inicio &&
      !!sessao.fim &&
      sessao.inicio < sessao.fim
    );
  }

  quantidadeInvalida(): boolean {
    const control = this.form.controls.quantidadeSessoes;

    return control.invalid && (control.touched || this.tentouSalvar);
  }

}