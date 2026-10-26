export interface Agendamento {
  id: number;
  titulo: string;
  cliente: string;
  data: Date;
  inicio: string;
  fim: string;
  tipo: string;
  descricao: string;
  procedimento?: string;
  pago?: boolean;
  finalizado?: boolean;
}