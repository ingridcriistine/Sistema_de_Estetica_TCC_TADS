package tcc.sistema_estetica.DTOs;

public class CategoriaDTO {

    private String descricao;
    private String cor;

    public CategoriaDTO() {
    }

    public CategoriaDTO(String descricao, String cor) {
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