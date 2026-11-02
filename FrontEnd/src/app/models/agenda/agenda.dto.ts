export interface AgendaDTO {
    data: string;
    horaInicio: string;
    horaFim: string;
    descricao: string;
    desconto: number;
    idCliente: number;
    idServico: number;
    pago: boolean;
    finalizado: boolean;
    confirmarConflito?: boolean;
}

