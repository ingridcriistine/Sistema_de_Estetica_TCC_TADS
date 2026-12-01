package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;

public class ServicoResponseDTO {

    private Long idServico;
    private String nome;
    private String descricao;
    private BigDecimal preco;
    private Long idCategoria;
    private String categoria;
    private String corCategoria;

    public ServicoResponseDTO() {
    }

    public ServicoResponseDTO(Long idServico, String nome, String descricao,
                              BigDecimal preco, Long idCategoria, String categoria, String corCategoria) {
        this.idServico = idServico;
        this.nome = nome;
        this.descricao = descricao;
        this.preco = preco;
        this.idCategoria = idCategoria;
        this.categoria = categoria;
        this.corCategoria = corCategoria;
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

    public String getCorCategoria() {
        return corCategoria;
    }
}