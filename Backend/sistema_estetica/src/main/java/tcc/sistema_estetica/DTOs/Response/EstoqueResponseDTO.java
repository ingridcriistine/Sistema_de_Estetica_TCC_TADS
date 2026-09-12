package tcc.sistema_estetica.DTOs.Response;

import java.time.LocalDate;

public class EstoqueResponseDTO {

    private Long idEstoque;
    private LocalDate dataEntrada;
    private int quantidade;
    private LocalDate dataValidade;
    private Long idProduto;
    private String produto;
    private String descricao;
    private String tipo;
    private int estoqueMin;

    public EstoqueResponseDTO() {
    }

    public EstoqueResponseDTO(Long idEstoque,
                              LocalDate dataEntrada,
                              int quantidade,
                              LocalDate dataValidade,
                              Long idProduto,
                              String produto,
                              String descricao,
                              String tipo,
                              int estoqueMin) {

        this.idEstoque = idEstoque;
        this.dataEntrada = dataEntrada;
        this.quantidade = quantidade;
        this.dataValidade = dataValidade;
        this.idProduto = idProduto;
        this.produto = produto;
        this.descricao = descricao;
        this.tipo = tipo;
        this.estoqueMin = estoqueMin;
    }

    public Long getIdEstoque() {
        return idEstoque;
    }

    public LocalDate getDataEntrada() {
        return dataEntrada;
    }

    public int getQuantidade() {
        return quantidade;
    }

    public LocalDate getDataValidade() {
        return dataValidade;
    }

    public Long getIdProduto() {
        return idProduto;
    }

    public String getProduto() {
        return produto;
    }

    public String getDescricao() {
        return descricao;
    }

    public String getTipo() {
        return tipo;
    }

    public int getEstoqueMin() {
        return estoqueMin;
    }
}