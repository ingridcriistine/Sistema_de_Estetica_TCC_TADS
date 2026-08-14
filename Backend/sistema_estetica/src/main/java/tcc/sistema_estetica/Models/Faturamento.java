package tcc.sistema_estetica.Models;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "faturamentos")
public class Faturamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idFaturamento;

    private BigDecimal receita;
    private BigDecimal lucro;
    private LocalDate dataInicial;
    private LocalDate dataFim;

    @OneToMany(mappedBy = "faturamento")
    private List<Agendamento> agendamentos;

    public Faturamento(BigDecimal receita, BigDecimal lucro, LocalDate dataInicial, LocalDate dataFim) {
        this.receita = receita;
        this.lucro = lucro;
        this.dataInicial = dataInicial;
        this.dataFim = dataFim;
    }

    public Long getIdFaturamento() {
        return idFaturamento;
    }

    public BigDecimal getReceita() {
        return receita;
    }

    public void setReceita(BigDecimal receita) {
        this.receita = receita;
    }

    public BigDecimal getLucro() {
        return lucro;
    }

    public void setLucro(BigDecimal lucro) {
        this.lucro = lucro;
    }

    public LocalDate getDataInicial() {
        return dataInicial;
    }

    public void setDataInicial(LocalDate dataInicial) {
        this.dataInicial = dataInicial;
    }

    public LocalDate getDataFim() {
        return dataFim;
    }

    public void setDataFim(LocalDate dataFim) {
        this.dataFim = dataFim;
    }

    
}