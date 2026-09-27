package tcc.sistema_estetica.DTOs.Response;

public class CategoriaResponseDTO {

    private Long idCategoria;
    private String descricao;
    private String cor;

    public CategoriaResponseDTO() {
    }

    public CategoriaResponseDTO(Long idCategoria, String descricao, String cor) {
        this.idCategoria = idCategoria;
        this.descricao = descricao;
        this.cor = cor;
    }

    public Long getIdCategoria() {
        return idCategoria;
    }

    public String getDescricao() {
        return descricao;
    }

    public String getCor() {
        return cor;
    }
}
