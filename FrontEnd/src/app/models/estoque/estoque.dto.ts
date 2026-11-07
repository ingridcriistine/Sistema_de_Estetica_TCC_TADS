export interface EstoqueDTO {
  quantidade: number;
  dataValidade: string | null;
  idProduto: number;
}

export interface EstoqueBaixaDTO {
  quantidade: number;
}

export interface ProdutoEstoqueOption {
  id: number;
  nome: string;
}

export interface EntradaEstoqueForm {
  idProduto: number;
  quantidade: number;
  dataValidade: string | null;
}