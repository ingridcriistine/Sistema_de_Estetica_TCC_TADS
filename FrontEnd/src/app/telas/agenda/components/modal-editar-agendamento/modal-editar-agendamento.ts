import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

import { AgendaDTO } from '../../../../models/agenda/agenda.dto';
import { AgendaResponseDTO } from '../../../../models/agenda/agenda-response.dto';

import { ClienteResponseDTO } from '../../../../models/cliente/cliente-response.dto';
import { ServicoResponseDTO } from '../../../../models/servico/servico-response.dto';
import { ServicoDTO } from '../../../../models/servico/servico.dto';

import { ClienteService } from '../../../../services/cliente/cliente.service';
import { ServicoService } from '../../../../services/servico/servico.service';

@Component({
  selector: 'app-modal-editar-agendamento',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatIconModule
  ],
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

  confirmarConflito = false;

  clientes: ClienteResponseDTO[] = [];

  servicos: ServicoResponseDTO[] = [];
  servicoSelecionado: ServicoResponseDTO | null = null;

  form = new FormGroup({
    idCliente: new FormControl<number | null>(null, Validators.required),
    idServico: new FormControl<number | null>(null, Validators.required),

    descricao: new FormControl(''),

    desconto: new FormControl<number>(0),

    data: new FormControl('', Validators.required),
    horaInicio: new FormControl('', Validators.required),
    horaFim: new FormControl('', Validators.required),

    pago: new FormControl(false),
    finalizado: new FormControl(false)
  });

  constructor(
    private clienteService: ClienteService,
    private servicoService: ServicoService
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
    if (changes['agendamento'] && this.agendamento) {
      this.preencherFormulario();
    }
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

  preencherFormulario(): void {
    if (!this.agendamento) {
      return;
    }

    this.form.patchValue({
      idCliente: this.agendamento.idCliente,
      idServico: this.agendamento.idServico,

      descricao: this.agendamento.descricao,

      desconto: this.agendamento.desconto ?? 0,

      data: this.agendamento.data,
      horaInicio: this.agendamento.horaInicio,
      horaFim: this.agendamento.horaFim,

      pago: this.agendamento.pago ?? false,
      finalizado: this.agendamento.finalizado ?? false
    });

    this.atualizarServicoSelecionado();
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

    const agendamentoAtualizado: AgendaDTO = {
      data: valores.data!,
      horaInicio: valores.horaInicio!,
      horaFim: valores.horaFim!,
      descricao: valores.descricao ?? '',
      desconto: valores.desconto ?? 0,
      pago: valores.pago ?? false,
      finalizado: valores.finalizado ?? false,
      idCliente: valores.idCliente!,
      idServico: valores.idServico!,
      confirmarConflito: this.confirmarConflito
    };

    console.log('AgendaDTO para atualização:', agendamentoAtualizado);

    this.save.emit(agendamentoAtualizado);
  }

  excluir(): void {
    if (!this.agendamento) {
      return;
    }

    this.delete.emit(this.agendamento);
  }

  alternarStatus(status: 'pago' | 'finalizado'): void {
    const control = this.form.controls[status];

    control.setValue(!control.value);
  }

  fechar(): void {
    this.close.emit();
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
}