package tcc.sistema_estetica.DTOs;

public class ProdutoDTO {

    private String nome;
    private String descricao;
    private int estoqueMin;
    private Long idTipo;

    public ProdutoDTO() {
    }

    public ProdutoDTO(
            String nome,
            String descricao,
            int estoqueMin,
            Long idTipo) {

        this.nome = nome;
        this.descricao = descricao;
        this.estoqueMin = estoqueMin;
        this.idTipo = idTipo;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public int getEstoqueMin() {
        return estoqueMin;
    }

    public void setEstoqueMin(int estoqueMin) {
        this.estoqueMin = estoqueMin;
    }

    public Long getIdTipo() {
        return idTipo;
    }

    public void setIdTipo(Long idTipo) {
        this.idTipo = idTipo;
    }
}