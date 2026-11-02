export interface AgendaResponseDTO {
    idAgendamento: number;
    data: string;
    horaInicio: string;
    horaFim: string;
    descricao: string;
    valor: number;
    desconto: number;
    finalizado: boolean;
    pago: boolean;
    idCliente: number;
    cliente: string;
    idServico: number;
    servico: string;
    idSessao: number;
    numeroSessao: number;
    quantidadeSessoes: number;
    idPacote: string | null;
}