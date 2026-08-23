package tcc.sistema_estetica.DTOs.Response;

public class TipoResponseDTO {

    private Long idTipo;
    private String descricao;

    public TipoResponseDTO() {
    }

    public TipoResponseDTO(Long idTipo, String descricao) {
        this.idTipo = idTipo;
        this.descricao = descricao;
    }

    public Long getIdTipo() {
        return idTipo;
    }

    public String getDescricao() {
        return descricao;
    }
}