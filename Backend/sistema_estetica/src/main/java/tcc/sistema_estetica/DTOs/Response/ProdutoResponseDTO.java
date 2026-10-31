package tcc.sistema_estetica.DTOs.Response;

public class ProdutoResponseDTO {

    private Long idProduto;
    private String nome;
    private String descricao;
    private int estoqueMin;
    private Long idTipo;
    private String tipo;
    private String corTipo;

    public ProdutoResponseDTO() {
    }

    public ProdutoResponseDTO(
            Long idProduto,
            String nome,
            String descricao,
            int estoqueMin,
            Long idTipo,
            String tipo,
            String corTipo) {

        this.idProduto = idProduto;
        this.nome = nome;
        this.descricao = descricao;
        this.estoqueMin = estoqueMin;
        this.idTipo = idTipo;
        this.tipo = tipo;
        this.corTipo = corTipo;
    }

    public Long getIdProduto() {
        return idProduto;
    }

    public String getNome() {
        return nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public int getEstoqueMin() {
        return estoqueMin;
    }

    public Long getIdTipo() {
        return idTipo;
    }

    public String getTipo() {
        return tipo;
    }

    public String getCorTipo() {
        return corTipo;
    }
}