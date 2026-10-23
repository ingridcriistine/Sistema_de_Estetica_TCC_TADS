export interface LoteEstoque {
  id: number;
  produtoId: number;
  produto: string;
  dataEntrada: string;
  dataVencimento: string;
  quantidade: number;
}

export interface ItemEstoque {
  id: number;
  produto: string;
  descricao: string;
  tipo: {
    nome: string;
    cor: string;
  };
  quantidade: number;
  quantidadeMinima: number;
  proximoVencimento: number;
  lotes: LoteEstoque[];
}

export interface HistoricoEstoque {
  id: number;
  quantidade: number;
  dataEntrada: string;
  produto: string;
  descricao: string;
  dataVencimento: string;
  dataAlteracao: string;
}