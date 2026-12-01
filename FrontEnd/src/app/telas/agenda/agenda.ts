import { mostrarErro, mostrarSucesso } from '../../services/notificacao/error-popup.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { Menu } from '../../components/menu/menu';
import { AgendaDia } from './components/agenda-dia/agenda-dia';
import { AgendaSemana } from './components/agenda-semana/agenda-semana';
import { AgendaMes } from './components/agenda-mes/agenda-mes';
import { ModalCalendario } from './components/modal-calendario/modal-calendario';
import { ModalAgendamento } from './components/modal-agendamento/modal-agendamento';
import { ModalEditarAgendamento } from './components/modal-editar-agendamento/modal-editar-agendamento';
import { ModalExclusao } from '../../components/modal-exclusao/modal-exclusao';
import { AgendaResponseDTO } from '../../models/agenda/agenda-response.dto';
import { AgendaService } from '../../services/agenda/agenda.service';
import { AgendaDTO } from '../../models/agenda/agenda.dto';
import { ServicoResponseDTO } from '../../models/servico/servico-response.dto';
import { ServicoService } from '../../services/servico/servico.service';

@Component({
  selector: 'app-agenda',
  imports: [
    CommonModule,
    MatIconModule,
    Menu,
    AgendaDia,
    AgendaSemana,
    AgendaMes,
    ModalCalendario,
    ModalAgendamento,
    ModalEditarAgendamento,
    ModalExclusao
  ],
  templateUrl: './agenda.html',
  styleUrl: './agenda.css'
})
export class Agenda implements OnInit {

  dataAtual = new Date();
  calendarioAberto = false;
  modalAgendamentoAberto = false;
  modalEditarAberto = false;
  modalExcluirAberto = false;

  erroCadastro: string | null = null;
  conflitoDetectado = false;
  conflitoEdicaoDetectado = false;
  erroEdicao: string | null = null;
  conflitoInternoPacote = false;

  tipoVisualizacao: 'dia' | 'semana' | 'mes' = 'semana';

  agendamentoSelecionado: AgendaResponseDTO | null = null;
  agendamentos: AgendaResponseDTO[] = []

  servicos: ServicoResponseDTO[] = [];

  erroExclusao: string | null = null;

  constructor(private agendaService: AgendaService, private servicoService: ServicoService) { }

  ngOnInit(): void {
    this.listarAgendamentos();
    this.listarServicos();
  }

  listarAgendamentos(): void {
    this.agendaService.listar().subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos recebidos: ', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar agendamentos:', erro);
      }
    })
  }

  listarServicos(): void {
    this.servicoService.listar().subscribe({
      next: (servicos) => {
        this.servicos = servicos;
      },
      error: (erro) => {
        mostrarErro('Erro ao carregar serviços:', erro);
      }
    });
  }

  buscarPorId(id: number): void {
    this.agendaService.buscarPorId(id).subscribe({
      next: (agendamento) => {
        console.log('Agendamento encontrado:', agendamento);
        this.agendamentoSelecionado = agendamento;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar agendamento:', erro);
      }
    });
  }

  buscarPorCliente(idCliente: number): void {
    this.agendaService.buscarPorCliente(idCliente).subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos do cliente:', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar agendamentos do cliente:', erro);
      }
    });
  }

  buscarPorServico(idServico: number): void {
    this.agendaService.buscarPorServico(idServico).subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos do serviço:', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar agendamentos do serviço:', erro);
      }
    });
  }

  buscarPorData(data: string): void {
    this.agendaService.buscarPorData(data).subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos da data:', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar agendamentos por data:', erro);
      }
    });
  }

  buscarPorPeriodo(dataInicio: string, dataFim: string): void {
    this.agendaService.buscarPorPeriodo(dataInicio, dataFim).subscribe({
      next: (agendamentos) => {
        console.log('Agendamentos do período:', agendamentos);
        this.agendamentos = agendamentos;
      },
      error: (erro) => {
        mostrarErro('Erro ao buscar agendamentos por período:', erro);
      }
    });
  }

  adicionarAgendamento(evento: any): void {
    this.erroCadastro = null;
    this.conflitoDetectado = false;

    if (evento.tipo === 'unico') {
      this.agendaService.cadastrar(evento.dados).subscribe({
        next: () => {
          mostrarSucesso('Agendamento cadastrado com sucesso.');
          this.erroCadastro = null;
          this.modalAgendamentoAberto = false;
          this.conflitoDetectado = false;
          this.erroCadastro = null;
          this.listarAgendamentos();
        },
        error: (erro) => {
          mostrarErro('Erro ao cadastrar:', erro);

          if (erro.status === 409) {
            this.conflitoDetectado = true;
            this.erroCadastro = erro.error?.message ||
              'Já existe um agendamento nesse horário. Deseja confirmar mesmo assim?';

            return;
          }

          this.conflitoDetectado = false;
          this.erroCadastro = erro.error?.message ||
            'Não foi possível cadastrar o agendamento.';
        }
      });

      return;
    }

    if (evento.tipo === 'pacote') {
      this.agendaService.cadastrarPacote(evento.dados).subscribe({
        next: () => {
          mostrarSucesso('Pacote de sessões cadastrado com sucesso.');
          this.erroCadastro = null;
          this.modalAgendamentoAberto = false;
          this.conflitoDetectado = false;
          this.erroCadastro = null;
          this.listarAgendamentos();
        },
        error: (erro) => {
          if (erro.status === 409) {
            const mensagem = erro.error?.message || 'Conflito de horário.';

            this.erroCadastro = mensagem;

            this.conflitoInternoPacote = mensagem.includes(
              'As sessões do mesmo pacote'
            );

            this.conflitoDetectado = !this.conflitoInternoPacote;

            return;
          }

          this.erroCadastro = 'Erro ao cadastrar o pacote de sessões.';
        }
      });
    }
  }

  editarAgendamento(agendamento: AgendaDTO): void {
    if (!this.agendamentoSelecionado?.idAgendamento) {
      mostrarErro('Agendamento não selecionado para edição.');
      return;
    }

    this.erroEdicao = null;
    this.conflitoEdicaoDetectado = false;

    this.agendaService.atualizar(
      this.agendamentoSelecionado.idAgendamento,
      agendamento
    ).subscribe({
      next: () => {
        mostrarSucesso('Agendamento atualizado com sucesso.');
        this.fecharModalEdicao();
        this.listarAgendamentos();
      },
      error: (erro) => {
        mostrarErro('Erro ao atualizar agendamento:', erro);

        if (erro.status === 409) {
          this.conflitoEdicaoDetectado = true;
          this.erroEdicao = erro.error?.message ||
            'Já existe um agendamento nesse horário. Deseja confirmar mesmo assim?';
          return;
        }

        this.erroEdicao = erro.error?.message ||
          'Não foi possível atualizar o agendamento.';
      }
    });
  }

  excluirAgendamento(agendamento: AgendaResponseDTO): void {
    if (agendamento.pago || agendamento.finalizado) {
      return;
    }

    this.agendaService.excluir(agendamento.idAgendamento).subscribe({
      next: () => {
        mostrarSucesso('Agendamento excluído com sucesso.');
        this.fecharModalExclusao();
        this.listarAgendamentos();
      },
      error: (erro) => {
        mostrarErro('Erro ao excluir agendamento:', erro);

        this.erroExclusao =
          erro.error?.message ??
          'Não foi possível excluir o agendamento. Verifique se ele possui restrições.';
      }
    });
  }


  get tituloPeriodo(): string {
    if (this.tipoVisualizacao === 'dia') {
      return this.formatarData(this.dataAtual);
    }

    if (this.tipoVisualizacao === 'mes') {
      return this.formatarMes(this.dataAtual);
    }

    const inicioSemana = this.inicioDaSemana(this.dataAtual);
    const fimSemana = this.fimDaSemana(this.dataAtual);

    return `${inicioSemana.getDate()}-${fimSemana.getDate()} de ${this.nomeMes(fimSemana)} de ${fimSemana.getFullYear()}`;
  }

  get detalhesExclusao(): { label: string; valor: string }[] {
    const agendamento = this.agendamentoSelecionado;

    if (!agendamento) return [];

    const data = new Date(`${agendamento.data}T00:00:00`)
      .toLocaleDateString('pt-BR');

    return [
      { label: 'Cliente', valor: agendamento.cliente },
      { label: 'Serviço', valor: agendamento.servico },
      {
        label: 'Sessão selecionada',
        valor: `${agendamento.numeroSessao} de ${agendamento.quantidadeSessoes}`
      },
      { label: 'Data', valor: data },
      {
        label: 'Horário',
        valor: `${agendamento.horaInicio} às ${agendamento.horaFim}`
      }
    ];
  }

  abrirCalendario() {
    this.calendarioAberto = !this.calendarioAberto;
  }

  fecharCalendario() {
    this.calendarioAberto = false;
  }

  selecionarData(data: Date) {
    this.dataAtual = new Date(data);
    this.calendarioAberto = false;
  }

  voltarHoje() {
    this.dataAtual = new Date();
    this.calendarioAberto = false;
  }

  dataAnterior() {
    const novaData = new Date(this.dataAtual);

    if (this.tipoVisualizacao === 'dia') {
      novaData.setDate(novaData.getDate() - 1);
    }

    if (this.tipoVisualizacao === 'semana') {
      novaData.setDate(novaData.getDate() - 7);
    }

    if (this.tipoVisualizacao === 'mes') {
      novaData.setMonth(novaData.getMonth() - 1);
    }

    this.dataAtual = novaData;
  }

  proximaData() {
    const novaData = new Date(this.dataAtual);

    if (this.tipoVisualizacao === 'dia') {
      novaData.setDate(novaData.getDate() + 1);
    }

    if (this.tipoVisualizacao === 'semana') {
      novaData.setDate(novaData.getDate() + 7);
    }

    if (this.tipoVisualizacao === 'mes') {
      novaData.setMonth(novaData.getMonth() + 1);
    }

    this.dataAtual = novaData;
  }

  alterarVisualizacao(event: Event) {
    const select = event.target as HTMLSelectElement;

    this.tipoVisualizacao = select.value as 'dia' | 'semana' | 'mes';
  }

  abrirModalAgendamento(): void {
    this.erroCadastro = null;
    this.conflitoDetectado = false;
    this.modalAgendamentoAberto = true;
  }

  fecharModalAgendamento(): void {
    this.erroCadastro = null;
    this.modalAgendamentoAberto = false;
  }

  selecionarAgendamento(agendamento: AgendaResponseDTO): void {
    this.agendamentoSelecionado = agendamento;
    this.modalEditarAberto = true;
  }

  abrirModalEdicao(agendamento: AgendaResponseDTO): void {
    this.agendamentoSelecionado = agendamento;
    this.erroEdicao = null;
    this.conflitoEdicaoDetectado = false;
    this.modalEditarAberto = true;
  }

  fecharModalEdicao(): void {
    this.modalEditarAberto = false;
    this.agendamentoSelecionado = null;
    this.erroEdicao = null;
    this.conflitoEdicaoDetectado = false;
  }

  abrirModalExclusao(agendamento: AgendaResponseDTO): void {
    this.agendamentoSelecionado = agendamento;
    this.erroExclusao = null;
    this.modalEditarAberto = false;
    this.modalExcluirAberto = true;
  }

  fecharModalExclusao(): void {
    this.modalExcluirAberto = false;
    this.agendamentoSelecionado = null;
    this.erroExclusao = null;
  }

  confirmarExclusao(): void {
    const agendamento = this.agendamentoSelecionado;

    if (!agendamento || this.sessaoSelecionadaBloqueada) {
      return;
    }

    this.erroExclusao = null;
    this.excluirAgendamento(agendamento);
  }

  private inicioDaSemana(data: Date): Date {
    const resultado = new Date(data);
    const dia = resultado.getDay();

    const diferenca = dia === 0 ? -6 : 1 - dia;

    resultado.setDate(resultado.getDate() + diferenca);
    resultado.setHours(0, 0, 0, 0);

    return resultado;
  }

  confirmarExclusaoPacote(): void {
    const idPacote = this.agendamentoSelecionado?.idPacote;

    if (
      idPacote === null ||
      idPacote === undefined ||
      this.pacoteBloqueado
    ) {
      return;
    }

    this.erroExclusao = null;

    this.agendaService.excluirPacote(idPacote).subscribe({
      next: () => {
        mostrarSucesso('Pacote excluído com sucesso.');
        this.fecharModalExclusao();
        this.listarAgendamentos();
      },
      error: (erro) => {
        mostrarErro('Erro ao excluir pacote:', erro);

        this.erroExclusao =
          erro.error?.message ??
          'Não foi possível excluir o pacote. Verifique se existem sessões pagas ou realizadas.';
      }
    });
  }

  private fimDaSemana(data: Date): Date {
    const resultado = this.inicioDaSemana(data);

    resultado.setDate(resultado.getDate() + 6);
    resultado.setHours(0, 0, 0, 0);

    return resultado;
  }

  private formatarData(data: Date): string {
    return data.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  private formatarMes(data: Date): string {
    return data.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
  }

  private nomeMes(data: Date): string {
    return data.toLocaleDateString('pt-BR', {
      month: 'long'
    });
  }

  limparConflito(): void {
    this.conflitoDetectado = false;
    this.erroCadastro = null;
  }

  limparConflitoEdicao(): void {
    this.conflitoEdicaoDetectado = false;
    this.erroEdicao = null;
  }

  editarSessaoDoPacote(sessao: AgendaResponseDTO): void {
    this.agendamentoSelecionado = sessao;
  }

  get sessaoSelecionadaBloqueada(): boolean {
    const agendamento = this.agendamentoSelecionado;

    return !!agendamento && (
      agendamento.pago || agendamento.finalizado
    );
  }

  get pacoteBloqueado(): boolean {
    const idPacote = this.agendamentoSelecionado?.idPacote;

    if (idPacote === null || idPacote === undefined) {
      return false;
    }

    return this.agendamentos.some(agendamento =>
      String(agendamento.idPacote) === String(idPacote) &&
      (agendamento.pago || agendamento.finalizado)
    );
  }

  get motivoBloqueioSessao(): string {
    if (this.agendamentoSelecionado?.pago) {
      return 'Esta sessão não pode ser excluída porque já foi paga.';
    }

    if (this.agendamentoSelecionado?.finalizado) {
      return 'Esta sessão não pode ser excluída porque já foi realizada.';
    }

    return '';
  }

  get motivoBloqueioPacote(): string {
    const idPacote = this.agendamentoSelecionado?.idPacote;

    if (idPacote === null || idPacote === undefined) {
      return '';
    }

    const sessoesPacote = this.agendamentos.filter(agendamento =>
      String(agendamento.idPacote) === String(idPacote)
    );

    if (sessoesPacote.some(sessao => sessao.pago)) {
      return 'O pacote não pode ser excluído porque possui sessões pagas.';
    }

    if (sessoesPacote.some(sessao => sessao.finalizado)) {
      return 'O pacote não pode ser excluído porque possui sessões realizadas.';
    }

    return '';
  }
}