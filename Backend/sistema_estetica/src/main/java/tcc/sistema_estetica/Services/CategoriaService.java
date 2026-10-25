package tcc.sistema_estetica.Services;

import java.util.List;

import org.springframework.stereotype.Service;

import tcc.sistema_estetica.DTOs.CategoriaDTO;
import tcc.sistema_estetica.DTOs.Response.CategoriaResponseDTO;
import tcc.sistema_estetica.Exceptions.CategoriaAlreadyExistsException;
import tcc.sistema_estetica.Exceptions.CategoriaNotFoundException;
import tcc.sistema_estetica.Models.Categoria;
import tcc.sistema_estetica.Repositories.CategoriaRepository;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    private CategoriaResponseDTO toResponseDTO(Categoria categoria) {

        return new CategoriaResponseDTO(
            categoria.getIdCategoria(),
            categoria.getDescricao(),
            categoria.getCor()
        );
    }

    public List<CategoriaResponseDTO> listarTodos() {

        return categoriaRepository.findAllByOrderByIdCategoriaAsc()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public CategoriaResponseDTO buscarPorId(Long id) {

        Categoria categoria = buscarEntidadePorId(id);

        return toResponseDTO(categoria);
    }

    public CategoriaResponseDTO buscarPorDescricao(String descricao) {

        Categoria categoria = categoriaRepository
                .findByDescricaoIgnoreCase(descricao)
                .orElseThrow(() ->
                    new CategoriaNotFoundException(
                        "Categoria não encontrada."
                    )
                );

        return toResponseDTO(categoria);
    }

    public CategoriaResponseDTO cadastrar(CategoriaDTO dto) {
        validarCategoria(dto);

        verificarDescricaoDuplicada(dto.getDescricao());

        Categoria categoria = new Categoria();
        categoria.setDescricao(dto.getDescricao());
        categoria.setCor(dto.getCor());

        Categoria categoriaSalva =
                categoriaRepository.save(categoria);

        return toResponseDTO(categoriaSalva);
    }

    public CategoriaResponseDTO atualizar(Long id, CategoriaDTO dto) {

        validarCategoria(dto);

        Categoria categoria = buscarEntidadePorId(id);

        if (!categoria.getDescricao()
                .equalsIgnoreCase(dto.getDescricao())) {

            verificarDescricaoDuplicada(dto.getDescricao());
        }

        categoria.setDescricao(dto.getDescricao());
        categoria.setCor(dto.getCor());
        
        Categoria categoriaAtualizada =
                categoriaRepository.save(categoria);

        return toResponseDTO(categoriaAtualizada);
    }

    public void excluir(Long id) {

        Categoria categoria = buscarEntidadePorId(id);

        if (categoria.getServicos() != null &&
            !categoria.getServicos().isEmpty()) {

            throw new IllegalStateException(
                "Não é possível excluir uma categoria que possui serviços associados."
            );
        }

        categoriaRepository.delete(categoria);
    }

    private Categoria buscarEntidadePorId(Long id) {

        return categoriaRepository.findById(id)
                .orElseThrow(() ->
                    new CategoriaNotFoundException(
                        "Categoria não encontrada."
                    )
                );
    }

    private void validarCategoria(CategoriaDTO dto) {
        if (dto.getDescricao() == null || dto.getDescricao().isBlank()) {
            throw new IllegalArgumentException(
                "A descrição da categoria é obrigatória."
            );
        }

        if (dto.getCor() == null || dto.getCor().isBlank()) {
            throw new IllegalArgumentException(
                "A cor de identificação é obrigatória."
            );
        }
    }

    private void verificarDescricaoDuplicada(String descricao) {

        if (categoriaRepository
                .findByDescricaoIgnoreCase(descricao)
                .isPresent()) {

            throw new CategoriaAlreadyExistsException(
                "Já existe uma categoria com essa descrição."
            );
        }
    }
}