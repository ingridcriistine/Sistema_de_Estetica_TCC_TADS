package tcc.sistema_estetica.DTOs;

public class TipoDTO {

    private String descricao;

    public TipoDTO() {
    }

    public TipoDTO(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }
}