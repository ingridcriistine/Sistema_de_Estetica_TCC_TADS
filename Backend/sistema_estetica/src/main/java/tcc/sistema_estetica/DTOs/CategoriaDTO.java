package tcc.sistema_estetica.DTOs;

public class CategoriaDTO {

    private String descricao;

    public CategoriaDTO() {
    }

    public CategoriaDTO(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }
}