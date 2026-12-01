package tcc.sistema_estetica.DTOs;

import java.math.BigDecimal;

public class ServicoDTO {

    private String nome;
    private String descricao;
    private BigDecimal preco;
    private Long idCategoria;

    public ServicoDTO() {
    }

    public ServicoDTO(String nome, String descricao, BigDecimal preco, Long idCategoria) {
        this.nome = nome;
        this.descricao = descricao;
        this.preco = preco;
        this.idCategoria = idCategoria;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public BigDecimal getPreco() {
        return preco;
    }

    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }

    public Long getIdCategoria() {
        return idCategoria;
    }

    public void setIdCategoria(Long idCategoria) {
        this.idCategoria = idCategoria;
    }
}