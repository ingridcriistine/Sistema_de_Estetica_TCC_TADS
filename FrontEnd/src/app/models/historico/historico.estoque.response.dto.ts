export interface HistoricoEstoqueResponseDTO {
  idEstoque: number;
  idProduto: number | null;
  quantidade: number;
  dataEntrada: string | null;
  dataValidade: string | null;
  produto: string | null;
  descricao: string | null;
  dataHora: string;
  numeroRevisao: number;
  tipoOperacao: string;
}