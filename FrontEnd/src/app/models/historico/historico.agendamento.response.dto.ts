export interface HistoricoAgendamentoResponseDTO {
  idAgendamento: number;
  dataAgendamento: string;
  cliente: string;
  servico: string;
  valor: number;
  desconto: number;
  valorComDesconto: number;
  pago: boolean;
  finalizado: boolean;
  dataModificacao: string;
  tipoAlteracao: string;
}