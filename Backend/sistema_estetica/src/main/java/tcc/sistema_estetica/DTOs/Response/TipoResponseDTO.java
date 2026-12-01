package tcc.sistema_estetica.DTOs.Response;

public class TipoResponseDTO {

    private Long idTipo;
    private String descricao;
    private String cor;

    public TipoResponseDTO() {
    }

    public TipoResponseDTO(Long idTipo, String descricao, String cor) {
        this.idTipo = idTipo;
        this.descricao = descricao;
        this.cor = cor;
    }

    public Long getIdTipo() {
        return idTipo;
    }

    public String getDescricao() {
        return descricao;
    }

    public String getCor() {
        return cor;
    }
}