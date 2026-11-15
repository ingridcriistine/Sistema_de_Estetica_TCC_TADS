package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;

public class DashboardCategoriaResponseDTO {

    private Long idCategoria;
    private String categoria;
    private String cor;
    private BigDecimal faturamento;

    public DashboardCategoriaResponseDTO(
            Long idCategoria,
            String categoria,
            String cor,
            BigDecimal faturamento) {
        this.idCategoria = idCategoria;
        this.categoria = categoria;
        this.cor = cor;
        this.faturamento = faturamento;
    }

    public Long getIdCategoria() {
        return idCategoria;
    }

    public String getCategoria() {
        return categoria;
    }

    public String getCor() {
        return cor;
    }

    public BigDecimal getFaturamento() {
        return faturamento;
    }
}