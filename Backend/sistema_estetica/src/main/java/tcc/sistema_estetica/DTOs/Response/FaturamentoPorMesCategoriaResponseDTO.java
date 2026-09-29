package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;

public class FaturamentoPorMesCategoriaResponseDTO {

    private String mes;
    private String categoria;
    private BigDecimal faturamento;

    public FaturamentoPorMesCategoriaResponseDTO() {
    }

    public FaturamentoPorMesCategoriaResponseDTO(
            String mes,
            String categoria,
            BigDecimal faturamento) {
        this.mes = mes;
        this.categoria = categoria;
        this.faturamento = faturamento;
    }

    public String getMes() {
        return mes;
    }

    public void setMes(String mes) {
        this.mes = mes;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public BigDecimal getFaturamento() {
        return faturamento;
    }

    public void setFaturamento(BigDecimal faturamento) {
        this.faturamento = faturamento;
    }
}