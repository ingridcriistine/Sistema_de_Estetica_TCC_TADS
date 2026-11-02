package tcc.sistema_estetica.DTOs;

import java.math.BigDecimal;
import java.util.List;

public class AgendamentoPacoteDTO {

    private String descricao;
    private BigDecimal desconto;
    private Long idCliente;
    private Long idServico;
    private List<SessaoDTO> sessoes;
    private Boolean confirmarConflito = false;

    public AgendamentoPacoteDTO() {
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

    public List<SessaoDTO> getSessoes() {
        return sessoes;
    }

    public void setSessoes(List<SessaoDTO> sessoes) {
        this.sessoes = sessoes;
    }

    public Boolean getConfirmarConflito() {
        return confirmarConflito;
    }

    public void setConfirmarConflito(Boolean confirmarConflito) {
        this.confirmarConflito = confirmarConflito;
    }
}
