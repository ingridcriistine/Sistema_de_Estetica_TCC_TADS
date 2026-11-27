import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { NgxMaskDirective } from 'ngx-mask';

import { SelectPesquisa, SelectPesquisaOption } from '../../../../components/select-pesquisa/select-pesquisa';

import { AgendaDTO } from '../../../../models/agenda/agenda.dto';
import { AgendaResponseDTO } from '../../../../models/agenda/agenda-response.dto';

import { ClienteResponseDTO } from '../../../../models/cliente/cliente-response.dto';
import { ServicoResponseDTO } from '../../../../models/servico/servico-response.dto';

import { ClienteService } from '../../../../services/cliente/cliente.service';
import { ServicoService } from '../../../../services/servico/servico.service';
import { AgendaService } from '../../../../services/agenda/agenda.service';
import { mostrarErro } from '../../../../services/notificacao/error-popup.service';

@Component({
  selector: 'app-modal-editar-agendamento',
  standalone: true,
  imports: [ReactiveFormsModule, MatIconModule, DatePipe, CurrencyPipe, NgxMaskDirective, SelectPesquisa],
  templateUrl: './modal-editar-agendamento.html',
  styleUrl: './modal-editar-agendamento.css'
})
export class ModalEditarAgendamento implements OnInit, OnChanges {

  @Input() agendamento: AgendaResponseDTO | null = null;
  @Input() erroEdicao: string | null = null;
  @Input() conflitoEdicaoDetectado = false;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<AgendaDTO>();
  @Output() delete = new EventEmitter<AgendaResponseDTO>();
  @Output() cancelarConflito = new EventEmitter<void>();
  @Output() sessaoSelecionada = new EventEmitter<AgendaResponseDTO>();

  confirmarConflito = false;

  clientes: ClienteResponseDTO[] = [];
  servicos: ServicoResponseDTO[] = [];

  servicoSelecionado: ServicoResponseDTO | null = null;
  sessoesPacote: AgendaResponseDTO[] = [];

  get opcoesClientes(): SelectPesquisaOption[] {
    return this.clientes.map(cliente => ({
      label: cliente.nome,
      value: cliente.idCliente
    }));
  }

  get opcoesServicos(): SelectPesquisaOption[] {
    return this.servicos.map(servico => ({
      label: servico.nome,
      value: servico.idServico
    }));
  }

  abaAtiva: 'informacoes' | 'sessoes' = 'informacoes';

  private idPacoteCarregado: string | null = null;

  form = new FormGroup({
    idCliente: new FormControl<number | null>(null, Validators.required),
    idServico: new FormControl<number | null>(null, Validators.required),
    descricao: new FormControl(''),
    desconto: new FormControl<number>(0, [Validators.min(0)]),
    data: new FormControl('', Validators.required),
    horaInicio: new FormControl('', Validators.required),
    horaFim: new FormControl('', Validators.required),
    pago: new FormControl(false),
    finalizado: new FormControl(false)
  });

  constructor(
    private clienteService: ClienteService,
    private servicoService: ServicoService,
    private agendaService: AgendaService
  ) { }

  ngOnInit(): void {
    this.form.valueChanges.subscribe(() => {
      if (this.conflitoEdicaoDetectado || this.confirmarConflito) {
        this.confirmarConflito = false;
        this.conflitoEdicaoDetectado = false;
        this.erroEdicao = null;
      }
    });

    this.listarClientes();
    this.listarServicos();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['agendamento']) {
      this.abaAtiva = 'informacoes';

      if (this.agendamento) {
        this.preencherFormulario();
        this.carregarSessoesPacote();
      } else {
        this.sessoesPacote = [];
      }
    }
  }

  listarClientes(): void {
    this.clienteService.listar().subscribe({
      next: (clientes) => {
        this.clientes = clientes;

        if (this.agendamento) {
          this.form.controls.idCliente.setValue(
            Number(this.agendamento.idCliente)
          );
        }

        console.log('Clientes carregados:', this.clientes);
        console.log('Cliente selecionado:', this.form.controls.idCliente.value);
      },
      error: (erro) => mostrarErro('Erro ao buscar clientes:', erro)
    });
  }

  listarServicos(): void {
    this.servicoService.listar().subscribe({
      next: (servicos) => {
        this.servicos = servicos;

        if (this.agendamento) {
          this.form.controls.idServico.setValue(
            Number(this.agendamento.idServico)
          );
        }

        this.atualizarServicoSelecionado();

        console.log('Serviço selecionado:', this.servicoSelecionado);
      },
      error: (erro) => mostrarErro('Erro ao buscar serviços:', erro)
    });
  }

  preencherFormulario(): void {
    if (!this.agendamento) return;

    console.log('Agendamento recebido para edição:', this.agendamento);

    this.form.patchValue({
      idCliente: Number(this.agendamento.idCliente),
      idServico: Number(this.agendamento.idServico),
      descricao: this.agendamento.descricao ?? '',
      desconto: Number(this.agendamento.desconto ?? 0),
      data: this.agendamento.data,
      horaInicio: this.agendamento.horaInicio?.slice(0, 5) ?? '',
      horaFim: this.agendamento.horaFim?.slice(0, 5) ?? '',
      pago: this.agendamento.pago ?? false,
      finalizado: this.agendamento.finalizado ?? false
    });

    this.atualizarServicoSelecionado();
  }

  atualizarServicoSelecionado(): void {
    const idServico = this.form.controls.idServico.value;

    if (idServico === null || idServico === undefined) {
      this.servicoSelecionado = null;
      return;
    }

    this.servicoSelecionado =
      this.servicos.find(
        servico => Number(servico.idServico) === Number(idServico)
      ) ?? null;

    console.log('Serviço selecionado após atualização:', this.servicoSelecionado);
  }

  get ehPacote(): boolean {
    return this.agendamento?.idPacote !== null &&
      this.agendamento?.idPacote !== undefined;
  }

  get quantidadeSessoes(): number {
    return this.agendamento?.quantidadeSessoes
      ?? this.sessoesPacote.length
      ?? 0;
  }

  get valorIndividual(): number {
    const idServico = this.form.controls.idServico.value;

    if (!idServico) return 0;

    const servico = this.servicos.find(
      item => Number(item.idServico) === Number(idServico)
    );

    return servico?.preco ?? 0;
  }

  get descontoAtual(): number {
    return Number(this.agendamento?.desconto ?? 0);
  }

  get precoBase(): number {
    return this.ehPacote
      ? this.valorIndividual * this.quantidadeSessoes
      : this.valorIndividual;
  }

  get precoFinal(): number {
    const preco = this.valorIndividual;

    const desconto = this.ehPacote
      ? Number(this.agendamento?.desconto ?? 0)
      : Number(this.form.controls.desconto.value ?? 0);

    const quantidade = this.ehPacote
      ? this.quantidadeSessoes
      : 1;

    return Math.max(0, (preco * quantidade) - desconto);
  }

  get numeroSessaoAtual(): number {
    return this.agendamento?.numeroSessao ?? 0;
  }

  get descontoExibido(): number {
    return this.ehPacote
      ? this.descontoAtual
      : (this.form.controls.desconto.value ?? 0);
  }

  salvar(): void {
    if (this.form.invalid || !this.agendamento) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();

    if (valores.horaInicio! >= valores.horaFim!) {
      this.form.controls.horaFim.setErrors({ horarioInvalido: true });
      return;
    }

    if (this.horarioFoiAlterado && this.conflitoEdicaoDetectado) {
      this.confirmarConflito = true;
      return;
    }

    const agendamentoAtualizado: AgendaDTO = {
      data: valores.data!,
      horaInicio: valores.horaInicio!,
      horaFim: valores.horaFim!,
      descricao: valores.descricao ?? '',
      desconto: Number(this.form.controls.desconto.value) || 0,

      pago: valores.pago ?? false,
      finalizado: valores.finalizado ?? false,
      idCliente: valores.idCliente!,
      idServico: valores.idServico!,
      confirmarConflito: !this.horarioFoiAlterado || this.confirmarConflito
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

  selecionarSessao(sessao: AgendaResponseDTO): void {
    this.sessaoSelecionada.emit(sessao);
  }

  carregarSessoesPacote(): void {
    const idPacote = this.agendamento?.idPacote ?? null;

    if (!idPacote) {
      this.sessoesPacote = [];
      this.idPacoteCarregado = null;
      return;
    }

    this.idPacoteCarregado = idPacote;

    this.agendaService.buscarPorPacote(idPacote).subscribe({
      next: (sessoes) => {
        this.sessoesPacote = [...sessoes].sort(
          (a, b) => a.numeroSessao - b.numeroSessao
        );
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar sessões do pacote:', erro);
        this.sessoesPacote = [];
      }
    });
  }

  confirmarMesmoAssim(): void {
    this.confirmarConflito = true;
    this.conflitoEdicaoDetectado = false;
    this.salvar();
  }

  voltarAlterarHorario(): void {
    this.confirmarConflito = false;
    this.cancelarConflito.emit();
  }

  fechar(): void {
    this.close.emit();
  }

  get horarioFoiAlterado(): boolean {
    if (!this.agendamento) return false;

    const normalizarHora = (hora: string | null | undefined): string =>
      (hora ?? '').slice(0, 5);

    return (
      this.form.controls.data.value !== this.agendamento.data ||
      normalizarHora(this.form.controls.horaInicio.value) !==
      normalizarHora(this.agendamento.horaInicio) ||
      normalizarHora(this.form.controls.horaFim.value) !==
      normalizarHora(this.agendamento.horaFim)
    );
  }
}