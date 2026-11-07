package tcc.sistema_estetica.Services;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import tcc.sistema_estetica.DTOs.EstoqueBaixaDTO;
import tcc.sistema_estetica.DTOs.EstoqueDTO;
import tcc.sistema_estetica.DTOs.Response.EstoqueResponseDTO;
import tcc.sistema_estetica.DTOs.Response.EstoqueResumoResponseDTO;
import tcc.sistema_estetica.Exceptions.EstoqueNotFoundException;
import tcc.sistema_estetica.Exceptions.EstoqueQuantidadeInsuficienteException;
import tcc.sistema_estetica.Exceptions.ProdutoNotFoundException;
import tcc.sistema_estetica.Models.Estoque;
import tcc.sistema_estetica.Models.Produto;
import tcc.sistema_estetica.Repositories.EstoqueRepository;
import tcc.sistema_estetica.Repositories.ProdutoRepository;

@Service
public class EstoqueService {

    private final EstoqueRepository estoqueRepository;
    private final ProdutoRepository produtoRepository;

    public EstoqueService(EstoqueRepository estoqueRepository,
            ProdutoRepository produtoRepository) {
        this.estoqueRepository = estoqueRepository;
        this.produtoRepository = produtoRepository;
    }

    private EstoqueResponseDTO toResponseDTO(Estoque estoque) {

        Produto produto = estoque.getProduto();

        return new EstoqueResponseDTO(
                estoque.getIdEstoque(),
                estoque.getDataEntrada(),
                estoque.getQuantidade(),
                estoque.getDataValidade(),
                produto.getIdProduto(),
                produto.getNome(),
                produto.getDescricao(),
                produto.getTipo().getDescricao(),
                produto.getEstoqueMin()
        );
    }

    public List<EstoqueResponseDTO> listarTodos() {

        return estoqueRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public List<EstoqueResumoResponseDTO> listarResumo() {

        List<Estoque> estoques = estoqueRepository.findAll();

        Map<Long, List<Estoque>> estoquesPorProduto = new HashMap<>();

        for (Estoque estoque : estoques) {

            Long idProduto = estoque.getProduto().getIdProduto();

            estoquesPorProduto
                    .computeIfAbsent(idProduto, key -> new ArrayList<>())
                    .add(estoque);
        }

        List<EstoqueResumoResponseDTO> resumo = new ArrayList<>();

        for (List<Estoque> estoquesDoProduto : estoquesPorProduto.values()) {

            Produto produto = estoquesDoProduto.get(0).getProduto();

            int quantidadeTotal = 0;
            LocalDate proximoVencimento = null;

            for (Estoque estoque : estoquesDoProduto) {

                quantidadeTotal += estoque.getQuantidade();

                if (estoque.getQuantidade() > 0
                        && estoque.getDataValidade() != null
                        && (proximoVencimento == null
                        || estoque.getDataValidade().isBefore(proximoVencimento))) {

                    proximoVencimento = estoque.getDataValidade();
                }
            }

            resumo.add(new EstoqueResumoResponseDTO(
                    produto.getIdProduto(),
                    produto.getNome(),
                    produto.getDescricao(),
                    produto.getTipo().getDescricao(),
                    quantidadeTotal,
                    produto.getEstoqueMin(),
                    proximoVencimento
            ));
        }

        resumo.sort(
            Comparator.comparing(
                EstoqueResumoResponseDTO::getProximoVencimento,
                Comparator.nullsLast(Comparator.naturalOrder())
            )
        );

        return resumo;
    }

    public EstoqueResponseDTO buscarPorId(Long id) {

        Estoque estoque = buscarEntidadePorId(id);

        return toResponseDTO(estoque);
    }

    public List<EstoqueResponseDTO> buscarPorProduto(Long idProduto) {

        if (!produtoRepository.existsById(idProduto)) {
            throw new ProdutoNotFoundException(
                    "Produto não encontrado."
            );
        }

        return estoqueRepository.findByProdutoIdProdutoOrderByDataValidadeAsc(idProduto)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public EstoqueResponseDTO cadastrar(EstoqueDTO dto) {

        Produto produto = buscarProdutoPorId(dto.getIdProduto());

        validarQuantidade(dto.getQuantidade());
        
        if (dto.getDataValidade() == null) {
            throw new IllegalArgumentException("A data de validade é obrigatória.");
        }

        if (dto.getDataValidade() != null
                && dto.getDataValidade().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "A data de validade não pode ser anterior à data atual."
            );
        }

        Estoque estoque = new Estoque(
                LocalDate.now(),
                dto.getQuantidade(),
                dto.getDataValidade(),
                produto
        );

        Estoque estoqueSalvo = estoqueRepository.save(estoque);

        return toResponseDTO(estoqueSalvo);
    }

    public EstoqueResponseDTO atualizar(Long id, EstoqueDTO dto) {

        Estoque estoque = buscarEntidadePorId(id);

        Produto produto = buscarProdutoPorId(dto.getIdProduto());

        validarQuantidade(dto.getQuantidade());

        if (dto.getDataValidade() != null
                && dto.getDataValidade().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "A data de validade não pode ser anterior à data atual."
            );
        }

        estoque.setQuantidade(dto.getQuantidade());
        estoque.setDataValidade(dto.getDataValidade());
        estoque.setProduto(produto);

        Estoque estoqueAtualizado = estoqueRepository.save(estoque);

        return toResponseDTO(estoqueAtualizado);
    }

    public EstoqueResponseDTO darBaixa(Long id, EstoqueBaixaDTO dto) {

        Estoque estoque = buscarEntidadePorId(id);

        if (dto.getQuantidade() <= 0) {
            throw new IllegalArgumentException(
                    "A quantidade da baixa deve ser maior que zero."
            );
        }

        if (dto.getQuantidade() > estoque.getQuantidade()) {
            throw new EstoqueQuantidadeInsuficienteException(
                    "A quantidade solicitada é maior que a quantidade disponível nesta entrada."
            );
        }

        estoque.setQuantidade(
                estoque.getQuantidade() - dto.getQuantidade()
        );

        Estoque estoqueAtualizado = estoqueRepository.save(estoque);

        return toResponseDTO(estoqueAtualizado);
    }

    public void excluir(Long id) {

        Estoque estoque = buscarEntidadePorId(id);

        estoqueRepository.delete(estoque);
    }

    private Estoque buscarEntidadePorId(Long id) {

        return estoqueRepository.findById(id)
                .orElseThrow(()
                        -> new EstoqueNotFoundException(
                                "Entrada de estoque não encontrada."
                        ));
    }

    private Produto buscarProdutoPorId(Long idProduto) {

        return produtoRepository.findById(idProduto)
                .orElseThrow(()
                        -> new ProdutoNotFoundException(
                                "Produto não encontrado."
                        ));
    }

    private void validarQuantidade(Integer quantidade) {
    if (quantidade == null || quantidade < 1) {
        throw new IllegalArgumentException(
                "A quantidade deve ser maior ou igual a 1."
        );
    }
}
}
