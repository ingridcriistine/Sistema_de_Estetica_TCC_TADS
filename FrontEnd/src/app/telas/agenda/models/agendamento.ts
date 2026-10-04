export interface Agendamento {
  id: number;
  titulo: string;
  cliente: string;
  profissional: string;
  data: Date;
  inicio: string;
  fim: string;
  tipo: string;
  observacao: string;
  procedimento?: string;
  pago?: boolean;
  finalizado?: boolean;
}