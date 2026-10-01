package tcc.sistema_estetica.DTOs;

public class TipoDTO {

    private String descricao;
    private String cor;

    public TipoDTO() {
    }

    public TipoDTO(String descricao, String cor) {
        this.descricao = descricao;
        this.cor = cor;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String getCor() {
        return cor;
    }

    public void setCor(String cor) {
        this.cor = cor;
    }
}