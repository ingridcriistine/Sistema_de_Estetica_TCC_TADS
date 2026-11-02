package tcc.sistema_estetica.DTOs.Response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

import tools.jackson.databind.annotation.JsonSerialize;
import tools.jackson.databind.ser.std.ToStringSerializer;

public class AgendamentoResponseDTO {

    private Long idAgendamento;

    private LocalDate data;
    private LocalTime horaInicio;
    private LocalTime horaFim;

    private String descricao;
    private BigDecimal valor;
    private BigDecimal desconto;

    private boolean finalizado;
    private boolean pago;

    private Long idCliente;
    private String cliente;

    private Long idServico;
    private String servico;

    private Long idSessao;
    private int numeroSessao;
    private int quantidadeSessoes;

    @JsonSerialize(using = ToStringSerializer.class)
    private Long idPacote;

    public AgendamentoResponseDTO() {
    }

    public AgendamentoResponseDTO(
            Long idAgendamento,
            LocalDate data,
            LocalTime horaInicio,
            LocalTime horaFim,
            String descricao,
            BigDecimal valor,
            BigDecimal desconto,
            boolean finalizado,
            boolean pago,
            Long idCliente,
            String cliente,
            Long idServico,
            String servico,
            Long idSessao,
            int numeroSessao,
            int quantidadeSessoes,
            Long idPacote) {

        this.idAgendamento = idAgendamento;
        this.data = data;
        this.horaInicio = horaInicio;
        this.horaFim = horaFim;
        this.descricao = descricao;
        this.valor = valor;
        this.desconto = desconto;
        this.finalizado = finalizado;
        this.pago = pago;
        this.idCliente = idCliente;
        this.cliente = cliente;
        this.idServico = idServico;
        this.servico = servico;
        this.idSessao = idSessao;
        this.numeroSessao = numeroSessao;
        this.quantidadeSessoes = quantidadeSessoes;
        this.idPacote = idPacote;
    }

    public Long getIdAgendamento() {
        return idAgendamento;
    }

    public LocalDate getData() {
        return data;
    }

    public LocalTime getHoraInicio() {
        return horaInicio;
    }

    public LocalTime getHoraFim() {
        return horaFim;
    }

    public BigDecimal getValor() {
        return valor;
    }

    public BigDecimal getDesconto() {
        return desconto;
    }

    public boolean isFinalizado() {
        return finalizado;
    }

    public boolean isPago() {
        return pago;
    }

    public Long getIdCliente() {
        return idCliente;
    }

    public String getCliente() {
        return cliente;
    }

    public Long getIdServico() {
        return idServico;
    }

    public String getServico() {
        return servico;
    }

    public Long getIdSessao() {
        return idSessao;
    }

    public int getNumeroSessao() {
        return numeroSessao;
    }

    public int getQuantidadeSessoes() {
        return quantidadeSessoes;
    }

    public Long getIdPacote() {
        return idPacote;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }
}
