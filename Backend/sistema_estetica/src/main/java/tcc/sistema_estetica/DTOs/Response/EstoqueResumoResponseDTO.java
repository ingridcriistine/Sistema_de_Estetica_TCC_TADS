package tcc.sistema_estetica.DTOs.Response;

import java.time.LocalDate;

public class EstoqueResumoResponseDTO {

    private Long idProduto;
    private String produto;
    private String descricao;
    private String tipo;
    private int quantidadeTotal;
    private int estoqueMin;
    private LocalDate proximoVencimento;

    public EstoqueResumoResponseDTO() {
    }

    public EstoqueResumoResponseDTO(
            Long idProduto,
            String produto,
            String descricao,
            String tipo,
            int quantidadeTotal,
            int estoqueMin,
            LocalDate proximoVencimento) {

        this.idProduto = idProduto;
        this.produto = produto;
        this.descricao = descricao;
        this.tipo = tipo;
        this.quantidadeTotal = quantidadeTotal;
        this.estoqueMin = estoqueMin;
        this.proximoVencimento = proximoVencimento;
    }

    public Long getIdProduto() {
        return idProduto;
    }

    public void setIdProduto(Long idProduto) {
        this.idProduto = idProduto;
    }

    public String getProduto() {
        return produto;
    }

    public void setProduto(String produto) {
        this.produto = produto;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public int getQuantidadeTotal() {
        return quantidadeTotal;
    }

    public void setQuantidadeTotal(int quantidadeTotal) {
        this.quantidadeTotal = quantidadeTotal;
    }

    public int getEstoqueMin() {
        return estoqueMin;
    }

    public void setEstoqueMin(int estoqueMin) {
        this.estoqueMin = estoqueMin;
    }

    public LocalDate getProximoVencimento() {
        return proximoVencimento;
    }

    public void setProximoVencimento(LocalDate proximoVencimento) {
        this.proximoVencimento = proximoVencimento;
    }
}