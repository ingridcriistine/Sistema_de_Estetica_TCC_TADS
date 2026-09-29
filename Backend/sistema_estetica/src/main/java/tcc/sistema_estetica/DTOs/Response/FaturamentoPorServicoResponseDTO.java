package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;

public class FaturamentoPorServicoResponseDTO {

    private String servico;
    private BigDecimal faturamento;

    public FaturamentoPorServicoResponseDTO() {
    }

    public FaturamentoPorServicoResponseDTO(
            String servico,
            BigDecimal faturamento) {
        this.servico = servico;
        this.faturamento = faturamento;
    }

    public String getServico() {
        return servico;
    }

    public void setServico(String servico) {
        this.servico = servico;
    }

    public BigDecimal getFaturamento() {
        return faturamento;
    }

    public void setFaturamento(BigDecimal faturamento) {
        this.faturamento = faturamento;
    }
}