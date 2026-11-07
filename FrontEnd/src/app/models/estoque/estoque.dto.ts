export interface EstoqueDTO {
  quantidade: number;
  dataValidade: string | null;
  idProduto: number;
}

export interface EstoqueBaixaDTO {
  quantidade: number;
}