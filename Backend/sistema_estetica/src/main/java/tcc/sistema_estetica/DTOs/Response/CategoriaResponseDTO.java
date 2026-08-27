package tcc.sistema_estetica.DTOs.Response;

public class CategoriaResponseDTO {

    private Long idCategoria;
    private String descricao;

    public CategoriaResponseDTO() {
    }

    public CategoriaResponseDTO(Long idCategoria, String descricao) {
        this.idCategoria = idCategoria;
        this.descricao = descricao;
    }

    public Long getIdCategoria() {
        return idCategoria;
    }

    public String getDescricao() {
        return descricao;
    }
}