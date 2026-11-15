export interface SessaoDTO {
  data: string;
  horaInicio: string;
  horaFim: string;
}

export interface AgendaPacoteDTO {
  descricao: string;
  desconto: number;
  idCliente: number;
  idServico: number;
  sessoes: SessaoDTO[];
  confirmarConflito?: boolean;
}