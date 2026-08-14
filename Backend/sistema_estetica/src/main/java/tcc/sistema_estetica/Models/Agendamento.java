package tcc.sistema_estetica.Models;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "agendamentos")
public class Agendamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate data;
    private LocalTime horaInicio;
    private LocalTime horaFim;
    private String descricao;
    private boolean finalizado;
    private boolean pago;
    private BigDecimal desconto;

    @ManyToOne
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @ManyToMany
    @JoinTable(
        name = "agendamento_servico",
        joinColumns = @JoinColumn(name = "agendamento_id"),
        inverseJoinColumns = @JoinColumn(name = "servico_id")
    )

    private List<Servico> servicos;

    @ManyToOne
    @JoinColumn(name = "faturamento_id")
    private Faturamento faturamento;

    @OneToOne
    @JoinColumn(name = "sessao_id")
    private Sessao sessao;

    public Agendamento() {
    }

    public Agendamento(LocalDate data, LocalTime horaInicio, LocalTime horaFim, String descricao, boolean finalizado, boolean pago, BigDecimal desconto, Cliente cliente, List<Servico> servicos) {
        this.data = data;
        this.horaInicio = horaInicio;
        this.horaFim = horaFim;
        this.descricao = descricao;
        this.finalizado = finalizado;
        this.pago = pago;
        this.desconto = desconto;
        this.cliente = cliente;
        this.servicos = servicos;
    }

    public Long getId() {
        return id;
    }
}

