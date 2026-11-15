export interface EstoqueResponseDTO {
  idEstoque: number;
  dataEntrada: string;
  quantidade: number;
  dataValidade: string | null;
  idProduto: number;
  produto: string;
  descricao: string;
  tipo: string;
  estoqueMin: number;
}

export interface EstoqueResumoResponseDTO {
  idProduto: number;
  produto: string;
  descricao: string;
  tipo: string;
  quantidadeTotal: number;
  estoqueMin: number;
  proximoVencimento: string | null;
}