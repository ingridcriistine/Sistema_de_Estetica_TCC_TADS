package tcc.sistema_estetica.DTOs;

import java.time.LocalDate;

public class EstoqueDTO {

    private int quantidade;
    private LocalDate dataValidade;
    private Long idProduto;

    public EstoqueDTO() {
    }

    public EstoqueDTO(int quantidade, LocalDate dataValidade, Long idProduto) {
        this.quantidade = quantidade;
        this.dataValidade = dataValidade;
        this.idProduto = idProduto;
    }

    public int getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(int quantidade) {
        this.quantidade = quantidade;
    }

    public LocalDate getDataValidade() {
        return dataValidade;
    }

    public void setDataValidade(LocalDate dataValidade) {
        this.dataValidade = dataValidade;
    }

    public Long getIdProduto() {
        return idProduto;
    }

    public void setIdProduto(Long idProduto) {
        this.idProduto = idProduto;
    }
}