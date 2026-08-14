package tcc.sistema_estetica.Models;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "sessoes")
public class Sessao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idSessao;

    private int quantidade;
    private int sessaoAtual;

    @OneToOne(mappedBy = "sessao")
    private Agendamento agendamento;

    public Sessao() {
    }

    public Sessao(int quantidade, int sessaoAtual) {
        this.quantidade = quantidade;
        this.sessaoAtual = sessaoAtual;
    }

    public Long getIdSessao() {
        return idSessao;
    }

    public int getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(int quantidade) {
        this.quantidade = quantidade;
    }

    public int getSessaoAtual() {
        return sessaoAtual;
    }

    public void setSessaoAtual(int sessaoAtual) {
        this.sessaoAtual = sessaoAtual;
    }

    
}