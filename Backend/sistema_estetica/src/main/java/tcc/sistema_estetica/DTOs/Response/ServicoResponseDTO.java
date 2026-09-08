package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;

public class ServicoResponseDTO {

    private Long idServico;
    private String nome;
    private String descricao;
    private BigDecimal preco;
    private Long idCategoria;
    private String categoria;

    public ServicoResponseDTO() {
    }

    public ServicoResponseDTO(Long idServico, String nome, String descricao,
                              BigDecimal preco, Long idCategoria, String categoria) {
        this.idServico = idServico;
        this.nome = nome;
        this.descricao = descricao;
        this.preco = preco;
        this.idCategoria = idCategoria;
        this.categoria = categoria;
    }

    public Long getIdServico() {
        return idServico;
    }

    public String getNome() {
        return nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public BigDecimal getPreco() {
        return preco;
    }

    public Long getIdCategoria() {
        return idCategoria;
    }

    public String getCategoria() {
        return categoria;
    }
}