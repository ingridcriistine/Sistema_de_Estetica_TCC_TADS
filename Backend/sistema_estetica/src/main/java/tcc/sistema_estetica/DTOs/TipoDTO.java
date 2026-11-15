package tcc.sistema_estetica.DTOs;

import jakarta.validation.constraints.NotBlank;

public class TipoDTO {

    @NotBlank(message = "A descrição do tipo é obrigatória.")
    private String descricao;
    
    @NotBlank(message = "A cor de identificação é obrigatória.")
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