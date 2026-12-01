package tcc.sistema_estetica.DTOs;

public class EstoqueBaixaDTO {

    private int quantidade;

    public EstoqueBaixaDTO() {
    }

    public EstoqueBaixaDTO(int quantidade) {
        this.quantidade = quantidade;
    }

    public int getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(int quantidade) {
        this.quantidade = quantidade;
    }
}