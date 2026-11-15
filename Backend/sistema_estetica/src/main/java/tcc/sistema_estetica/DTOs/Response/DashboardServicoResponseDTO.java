package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;

public class DashboardServicoResponseDTO {

    private Long idServico;
    private String servico;
    private Long idCategoria;
    private String categoria;
    private String cor;
    private BigDecimal faturamento;

    public DashboardServicoResponseDTO(
            Long idServico,
            String servico,
            Long idCategoria,
            String categoria,
            String cor,
            BigDecimal faturamento) {
        this.idServico = idServico;
        this.servico = servico;
        this.idCategoria = idCategoria;
        this.categoria = categoria;
        this.cor = cor;
        this.faturamento = faturamento;
    }

    public Long getIdServico() {
        return idServico;
    }

    public String getServico() {
        return servico;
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