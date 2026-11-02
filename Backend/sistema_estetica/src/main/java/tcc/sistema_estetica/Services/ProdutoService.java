package tcc.sistema_estetica.Services;

import java.util.List;

import org.springframework.stereotype.Service;

import tcc.sistema_estetica.DTOs.ProdutoDTO;
import tcc.sistema_estetica.DTOs.Response.ProdutoResponseDTO;
import tcc.sistema_estetica.Exceptions.ProdutoAlreadyExistsException;
import tcc.sistema_estetica.Exceptions.ProdutoNotFoundException;
import tcc.sistema_estetica.Exceptions.TipoNotFoundException;
import tcc.sistema_estetica.Models.Produto;
import tcc.sistema_estetica.Models.Tipo;
import tcc.sistema_estetica.Repositories.ProdutoRepository;
import tcc.sistema_estetica.Repositories.TipoRepository;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final TipoRepository tipoRepository;

    public ProdutoService(
            ProdutoRepository produtoRepository,
            TipoRepository tipoRepository) {

        this.produtoRepository = produtoRepository;
        this.tipoRepository = tipoRepository;
    }

    private ProdutoResponseDTO toResponseDTO(Produto produto) {

        return new ProdutoResponseDTO(
            produto.getIdProduto(),
            produto.getNome(),
            produto.getDescricao(),
            produto.getEstoqueMin(),
            produto.getTipo().getIdTipo(),
            produto.getTipo().getDescricao(),
            produto.getTipo().getCor()
        );
    }

    public List<ProdutoResponseDTO> listarTodos() {

        return produtoRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public ProdutoResponseDTO buscarPorId(Long id) {

        Produto produto = buscarEntidadePorId(id);

        return toResponseDTO(produto);
    }

    public ProdutoResponseDTO buscarPorNome(String nome) {

        Produto produto = produtoRepository
                .findByNomeIgnoreCase(nome)
                .orElseThrow(() ->
                    new ProdutoNotFoundException(
                        "Produto não encontrado."
                    )
                );

        return toResponseDTO(produto);
    }

    public ProdutoResponseDTO cadastrar(ProdutoDTO dto) {

        verificarNomeDuplicado(dto.getNome(), dto.getIdTipo());

        Tipo tipo = buscarTipoPorId(dto.getIdTipo());

        Produto produto = new Produto(
            dto.getNome(),
            dto.getDescricao(),
            dto.getEstoqueMin(),
            tipo
        );

        Produto produtoSalvo = produtoRepository.save(produto);

        return toResponseDTO(produtoSalvo);
    }

    public ProdutoResponseDTO atualizar(
            Long id,
            ProdutoDTO dto) {

        Produto produto = buscarEntidadePorId(id);

        if (!produto.getNome().equalsIgnoreCase(dto.getNome()) || !produto.getTipo().getIdTipo().equals(dto.getIdTipo())) {
            
            verificarNomeDuplicado(dto.getNome(), dto.getIdTipo());
        }

        Tipo tipo = buscarTipoPorId(dto.getIdTipo());

        produto.setNome(dto.getNome());
        produto.setDescricao(dto.getDescricao());
        produto.setEstoqueMin(dto.getEstoqueMin());
        produto.setTipo(tipo);

        Produto produtoAtualizado =
                produtoRepository.save(produto);

        return toResponseDTO(produtoAtualizado);
    }

    public void excluir(Long id) {

        Produto produto = buscarEntidadePorId(id);

        produtoRepository.delete(produto);
    }

    private Produto buscarEntidadePorId(Long id) {

        return produtoRepository.findById(id)
                .orElseThrow(() ->
                    new ProdutoNotFoundException(
                        "Produto não encontrado."
                    )
                );
    }

    private Tipo buscarTipoPorId(Long idTipo) {

        return tipoRepository.findById(idTipo)
                .orElseThrow(() ->
                    new TipoNotFoundException(
                        "Tipo não encontrado."
                    )
                );
    }

    private void verificarNomeDuplicado(String nome, Long idTipo) {

        if (produtoRepository
                .findByNomeIgnoreCaseAndTipo_IdTipo(nome, idTipo)
                .isPresent()) {

            throw new ProdutoAlreadyExistsException(
                "Já existe um produto com esse nome neste tipo."
            );
        }
    }
}