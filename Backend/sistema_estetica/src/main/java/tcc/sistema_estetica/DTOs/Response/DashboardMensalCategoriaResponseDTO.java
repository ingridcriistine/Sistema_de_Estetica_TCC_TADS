package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;

public class DashboardMensalCategoriaResponseDTO {

    private String mes;
    private Long idCategoria;
    private String categoria;
    private String cor;
    private BigDecimal faturamento;

    public DashboardMensalCategoriaResponseDTO(
        String mes,
        Long idCategoria,
        String categoria,
        String cor,
        BigDecimal faturamento
    ) {
        this.mes = mes;
        this.idCategoria = idCategoria;
        this.categoria = categoria;
        this.cor = cor;
        this.faturamento = faturamento;
    }

    public String getMes() {
        return mes;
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