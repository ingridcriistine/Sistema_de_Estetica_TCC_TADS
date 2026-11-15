package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class HistoricoAgendamentoResponseDTO {

    private Long idAgendamento;
    private LocalDate dataAgendamento;

    private String cliente;
    private String servico;

    private BigDecimal valor;
    private BigDecimal desconto;
    private BigDecimal valorComDesconto;

    private boolean pago;
    private boolean finalizado;

    private LocalDateTime dataModificacao;
    private String tipoAlteracao;

    public HistoricoAgendamentoResponseDTO(
            Long idAgendamento,
            LocalDate dataAgendamento,
            String cliente,
            String servico,
            BigDecimal valor,
            BigDecimal desconto,
            BigDecimal valorComDesconto,
            boolean pago,
            boolean finalizado,
            LocalDateTime dataModificacao,
            String tipoAlteracao) {

        this.idAgendamento = idAgendamento;
        this.dataAgendamento = dataAgendamento;
        this.cliente = cliente;
        this.servico = servico;
        this.valor = valor;
        this.desconto = desconto;
        this.valorComDesconto = valorComDesconto;
        this.pago = pago;
        this.finalizado = finalizado;
        this.dataModificacao = dataModificacao;
        this.tipoAlteracao = tipoAlteracao;
    }

    public Long getIdAgendamento() {
        return idAgendamento;
    }

    public LocalDate getDataAgendamento() {
        return dataAgendamento;
    }

    public String getCliente() {
        return cliente;
    }

    public String getServico() {
        return servico;
    }

    public BigDecimal getValor() {
        return valor;
    }

    public BigDecimal getDesconto() {
        return desconto;
    }

    public BigDecimal getValorComDesconto() {
        return valorComDesconto;
    }

    public boolean isPago() {
        return pago;
    }

    public boolean isFinalizado() {
        return finalizado;
    }

    public LocalDateTime getDataModificacao() {
        return dataModificacao;
    }

    public String getTipoAlteracao() {
        return tipoAlteracao;
    }
}