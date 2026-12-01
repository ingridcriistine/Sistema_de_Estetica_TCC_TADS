package tcc.sistema_estetica.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

public class AgendamentoDTO {

    private LocalDate data;
    private LocalTime horaInicio;
    private LocalTime horaFim;
    private String descricao;
    private BigDecimal desconto;
    private Long idCliente;
    private Long idServico;
    private boolean pago;
    private boolean finalizado;
    private Boolean confirmarConflito = false;

    public AgendamentoDTO() {
    }

    public LocalDate getData() {
        return data;
    }

    public void setData(LocalDate data) {
        this.data = data;
    }

    public LocalTime getHoraInicio() {
        return horaInicio;
    }

    public void setHoraInicio(LocalTime horaInicio) {
        this.horaInicio = horaInicio;
    }

    public LocalTime getHoraFim() {
        return horaFim;
    }

    public void setHoraFim(LocalTime horaFim) {
        this.horaFim = horaFim;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public BigDecimal getDesconto() {
        return desconto;
    }

    public void setDesconto(BigDecimal desconto) {
        this.desconto = desconto;
    }

    public Long getIdCliente() {
        return idCliente;
    }

    public void setIdCliente(Long idCliente) {
        this.idCliente = idCliente;
    }

    public Long getIdServico() {
        return idServico;
    }

    public void setIdServico(Long idServico) {
        this.idServico = idServico;
    }

    public Boolean getPago() {
        return pago;
    }

    public void setPago(Boolean pago) {
        this.pago = pago;
    }

    public Boolean getFinalizado() {
        return finalizado;
    }

    public void setFinalizado(Boolean finalizado) {
        this.finalizado = finalizado;
    }

    public Boolean getConfirmarConflito() {
        return confirmarConflito;
    }

    public void setConfirmarConflito(Boolean confirmarConflito) {
        this.confirmarConflito = confirmarConflito;
    }
}
