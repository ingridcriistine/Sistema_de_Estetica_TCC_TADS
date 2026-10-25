package tcc.sistema_estetica.Services;

import java.util.List;

import org.springframework.stereotype.Service;

import tcc.sistema_estetica.DTOs.Response.TipoResponseDTO;
import tcc.sistema_estetica.DTOs.TipoDTO;
import tcc.sistema_estetica.Exceptions.TipoAlreadyExistsException;
import tcc.sistema_estetica.Exceptions.TipoNotFoundException;
import tcc.sistema_estetica.Models.Tipo;
import tcc.sistema_estetica.Repositories.TipoRepository;

@Service
public class TipoService {

    private final TipoRepository tipoRepository;

    public TipoService(TipoRepository tipoRepository) {
        this.tipoRepository = tipoRepository;
    }

    private TipoResponseDTO toResponseDTO(Tipo tipo) {
        return new TipoResponseDTO(
            tipo.getIdTipo(),
            tipo.getDescricao(),
            tipo.getCor()
        );
    }

    public List<TipoResponseDTO> listarTodos() {
        return tipoRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public TipoResponseDTO buscarPorId(Long id) {

        Tipo tipo = buscarEntidadePorId(id);

        return toResponseDTO(tipo);
    }

     public TipoResponseDTO buscarPorDescricao(String descricao) {

        Tipo tipo = tipoRepository
                .findByDescricaoIgnoreCase(descricao)
                .orElseThrow(() ->
                    new TipoNotFoundException(
                        "Tipo não encontrado."
                    )
                );

        return toResponseDTO(tipo);
    }


    public TipoResponseDTO cadastrar(TipoDTO dto) {

        if (dto.getDescricao() == null || dto.getDescricao().isBlank()) {
            throw new IllegalArgumentException(
                "A descrição do tipo é obrigatória."
            );
        }

        if (dto.getCor() == null || dto.getCor().isBlank()) {
            throw new IllegalArgumentException(
                "A cor de identificação é obrigatória."
            );
        }

        verificarDescricaoDuplicada(dto.getDescricao());

        Tipo tipo = new Tipo();
        tipo.setDescricao(dto.getDescricao());
        tipo.setCor(dto.getCor());

        Tipo tipoSalvo = tipoRepository.save(tipo);

        return toResponseDTO(tipoSalvo);
    }

    public TipoResponseDTO atualizar(Long id, TipoDTO dto) {

        Tipo tipo = buscarEntidadePorId(id);

        if (dto.getDescricao() == null || dto.getDescricao().isBlank()) {
            throw new IllegalArgumentException(
                "A descrição do tipo é obrigatória."
            );
        }

        if (dto.getCor() == null || dto.getCor().isBlank()) {
            throw new IllegalArgumentException(
                "A cor de identificação é obrigatória."
            );
        }
        
        if (!tipo.getDescricao().equalsIgnoreCase(dto.getDescricao())) {
            verificarDescricaoDuplicada(dto.getDescricao());
        }

        tipo.setDescricao(dto.getDescricao());
        tipo.setCor(dto.getCor());

        Tipo tipoAtualizado = tipoRepository.save(tipo);

        return toResponseDTO(tipoAtualizado);
    }

    public void excluir(Long id) {

        Tipo tipo = buscarEntidadePorId(id);

        if (tipo.getProdutos() != null && !tipo.getProdutos().isEmpty()) {
            throw new IllegalStateException(
                "Não é possível excluir um tipo que possui produtos associados."
            );
        }

        tipoRepository.delete(tipo);
    }

    private Tipo buscarEntidadePorId(Long id) {

        return tipoRepository.findById(id)
                .orElseThrow(() ->
                    new TipoNotFoundException(
                        "Tipo não encontrado."
                    )
                );
    }

    private void verificarDescricaoDuplicada(String descricao) {

        if (tipoRepository.findByDescricaoIgnoreCase(descricao).isPresent()) {

            throw new TipoAlreadyExistsException(
                "Já existe um tipo com essa descrição."
            );
        }
    }
}