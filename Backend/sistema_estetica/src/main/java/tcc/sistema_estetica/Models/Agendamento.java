package tcc.sistema_estetica.Models;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

import org.hibernate.envers.Audited;
import org.hibernate.envers.RelationTargetAuditMode;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Audited
@Table(name = "agendamentos")
public class Agendamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idAgendamento;

    private LocalDate data;

    private LocalTime horaInicio;

    private LocalTime horaFim;

    private String descricao;

    private BigDecimal valor;

    private boolean finalizado;

    private boolean pago;

    private BigDecimal desconto;

    private String nomeClienteHistorico;
    
    private String nomeServicoHistorico;    

    @ManyToOne
    @Audited(targetAuditMode = RelationTargetAuditMode.NOT_AUDITED)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @ManyToOne
    @Audited(targetAuditMode = RelationTargetAuditMode.NOT_AUDITED)
    @JoinColumn(name = "servico_id", nullable = false)
    private Servico servico;

    @ManyToOne
    @Audited(targetAuditMode = RelationTargetAuditMode.NOT_AUDITED)
    @JoinColumn(name = "faturamento_id")
    private Faturamento faturamento;

    @OneToOne(cascade = CascadeType.PERSIST)
    @Audited(targetAuditMode = RelationTargetAuditMode.NOT_AUDITED)
    @JoinColumn(name = "sessao_id")
    private Sessao sessao;

    public Agendamento() {
    }

    public Agendamento(
            LocalDate data,
            LocalTime horaInicio,
            LocalTime horaFim,
            String descricao,
            BigDecimal valor,
            boolean finalizado,
            boolean pago,
            BigDecimal desconto,
            Cliente cliente,
            Servico servico,
            Sessao sessao) {

        this.data = data;
        this.horaInicio = horaInicio;
        this.horaFim = horaFim;
        this.descricao = descricao;
        this.valor = valor;
        this.finalizado = finalizado;
        this.pago = pago;
        this.desconto = desconto;
        this.cliente = cliente;
        this.servico = servico;
        this.sessao = sessao;
    }

    public Long getIdAgendamento() {
        return idAgendamento;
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

    public BigDecimal getValor() {
        return valor;
    }

    public void setValor(BigDecimal valor) {
        this.valor = valor;
    }

    public boolean isFinalizado() {
        return finalizado;
    }

    public void setFinalizado(boolean finalizado) {
        this.finalizado = finalizado;
    }

    public boolean isPago() {
        return pago;
    }

    public void setPago(boolean pago) {
        this.pago = pago;
    }

    public BigDecimal getDesconto() {
        return desconto;
    }

    public void setDesconto(BigDecimal desconto) {
        this.desconto = desconto;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }

    public Servico getServico() {
        return servico;
    }

    public void setServico(Servico servico) {
        this.servico = servico;
    }

    public Faturamento getFaturamento() {
        return faturamento;
    }

    public void setFaturamento(Faturamento faturamento) {
        this.faturamento = faturamento;
    }

    public Sessao getSessao() {
        return sessao;
    }

    public void setSessao(Sessao sessao) {
        this.sessao = sessao;
    }

    public String getNomeClienteHistorico() {
        return nomeClienteHistorico;
    }

    public void setNomeClienteHistorico(String nomeClienteHistorico) {
        this.nomeClienteHistorico = nomeClienteHistorico;
    }

    public String getNomeServicoHistorico() {
        return nomeServicoHistorico;
    }

    public void setNomeServicoHistorico(String nomeServicoHistorico) {
        this.nomeServicoHistorico = nomeServicoHistorico;
    }
}