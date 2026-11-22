import { EstoqueResumoResponseDTO } from '../models/estoque/estoque.response.dto';

export const DIAS_ALERTA_VALIDADE = 30;

export type StatusValidade = 'vencido' | 'proximo' | 'ok';

export interface StatusEstoque {
  estoqueBaixo: boolean;
  statusValidade: StatusValidade;
  dataValidadeFormatada: string;
  temAlerta: boolean;
}

function obterHojeNormalizado(hoje: Date): Date {
  const data = new Date(hoje);
  data.setHours(0, 0, 0, 0);
  return data;
}

export function avaliarDataValidade(
  dataValidade: string | null,
  hoje: Date = new Date()
): StatusValidade {
  if (!dataValidade) {
    return 'ok';
  }

  const hojeNormalizado = obterHojeNormalizado(hoje);

  const limite = new Date(hojeNormalizado);
  limite.setDate(limite.getDate() + DIAS_ALERTA_VALIDADE);

  const data = new Date(`${dataValidade.slice(0, 10)}T00:00:00`);

  if (data < hojeNormalizado) {
    return 'vencido';
  }

  if (data <= limite) {
    return 'proximo';
  }

  return 'ok';
}

export function avaliarEstoque(
  produto: EstoqueResumoResponseDTO,
  hoje: Date = new Date()
): StatusEstoque {
  const statusValidade = avaliarDataValidade(
    produto.proximoVencimento,
    hoje
  );

  const dataValidadeFormatada = produto.proximoVencimento
    ? new Date(`${produto.proximoVencimento.slice(0, 10)}T00:00:00`)
        .toLocaleDateString('pt-BR')
    : '';


  const estoqueBaixo = produto.quantidadeTotal <= produto.estoqueMin;

  return {
    estoqueBaixo,
    statusValidade,
    dataValidadeFormatada,
    temAlerta: estoqueBaixo || statusValidade !== 'ok'
  };
}
