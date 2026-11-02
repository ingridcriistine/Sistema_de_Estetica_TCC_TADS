package tcc.sistema_estetica.Services;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import tcc.sistema_estetica.DTOs.Response.ServicoResponseDTO;
import tcc.sistema_estetica.DTOs.ServicoDTO;
import tcc.sistema_estetica.Exceptions.CategoriaNotFoundException;
import tcc.sistema_estetica.Exceptions.ServicoAlreadyExistsException;
import tcc.sistema_estetica.Exceptions.ServicoNotFoundException;
import tcc.sistema_estetica.Models.Categoria;
import tcc.sistema_estetica.Models.Servico;
import tcc.sistema_estetica.Repositories.CategoriaRepository;
import tcc.sistema_estetica.Repositories.ServicoRepository;

@Service
public class ServicoService {

    private final ServicoRepository servicoRepository;
    private final CategoriaRepository categoriaRepository;

    public ServicoService(ServicoRepository servicoRepository,
                          CategoriaRepository categoriaRepository) {
        this.servicoRepository = servicoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    private ServicoResponseDTO toResponseDTO(Servico servico) {
        return new ServicoResponseDTO(
                servico.getIdServico(),
                servico.getNome(),
                servico.getDescricao(),
                servico.getPreco(),
                servico.getCategoria().getIdCategoria(),
                servico.getCategoria().getDescricao(),
                servico.getCategoria().getCor()
        );
    }

    public List<ServicoResponseDTO> listarTodos() {
        return servicoRepository.findAllByOrderByIdServicoAsc()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public ServicoResponseDTO buscarPorId(Long id) {
        Servico servico = buscarEntidadePorId(id);
        return toResponseDTO(servico);
    }

    public ServicoResponseDTO buscarPorNome(String nome) {

        Servico servico = servicoRepository
                .findByNomeIgnoreCase(nome)
                .orElseThrow(() ->
                        new ServicoNotFoundException("Serviço não encontrado."));

        return toResponseDTO(servico);
    }

    public ServicoResponseDTO cadastrar(ServicoDTO dto) {
        validarServico(dto);

        Categoria categoria = buscarCategoriaPorId(dto.getIdCategoria());
        
        verificarNomeDuplicado(dto.getNome());

        Servico servico = new Servico(
                dto.getNome(),
                dto.getDescricao(),
                dto.getPreco(),
                categoria
        );

        Servico servicoSalvo = servicoRepository.save(servico);

        return toResponseDTO(servicoSalvo);
    }

    public ServicoResponseDTO atualizar(Long id, ServicoDTO dto) {

        Servico servico = buscarEntidadePorId(id);

        if (!servico.getNome().equalsIgnoreCase(dto.getNome())) {
            verificarNomeDuplicado(dto.getNome());
        }

        Categoria categoria = buscarCategoriaPorId(dto.getIdCategoria());

        servico.setNome(dto.getNome());
        servico.setDescricao(dto.getDescricao());
        servico.setPreco(dto.getPreco());
        servico.setCategoria(categoria);

        Servico servicoAtualizado = servicoRepository.save(servico);

        return toResponseDTO(servicoAtualizado);
    }

    public void excluir(Long id) {

        Servico servico = buscarEntidadePorId(id);

        if (servico.getAgendamentos() != null &&
            !servico.getAgendamentos().isEmpty()) {

            throw new IllegalStateException(
                    "Não é possível excluir o serviço pois existem agendamentos vinculados."
            );
        }

        servicoRepository.delete(servico);
    }

    private Servico buscarEntidadePorId(Long id) {
        return servicoRepository.findById(id)
                .orElseThrow(() ->
                        new ServicoNotFoundException("Serviço não encontrado."));
    }

    private Categoria buscarCategoriaPorId(Long idCategoria) {
        return categoriaRepository.findById(idCategoria)
                .orElseThrow(() ->
                    new CategoriaNotFoundException("Categoria não encontrada."));
    }

    private void validarServico(ServicoDTO dto) {
        if (dto.getNome() == null || dto.getNome().isBlank()) {
            throw new IllegalArgumentException(
                "O nome do serviço é obrigatório."
            );
        }

        if (dto.getDescricao() == null || dto.getDescricao().isBlank()) {
            throw new IllegalArgumentException(
                "A descrição do serviço é obrigatória."
            );
        }

        if (dto.getPreco() == null ||
            dto.getPreco().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                "O preço do serviço é obrigatório e deve ser maior ou igual a zero."
            );
        }

        if (dto.getIdCategoria() == null) {
            throw new IllegalArgumentException(
                "A categoria do serviço é obrigatória."
            );
        }
    }

    private void verificarNomeDuplicado(String nome) {

        if (servicoRepository.findByNomeIgnoreCase(nome).isPresent()) {
            throw new ServicoAlreadyExistsException(
                    "Já existe um serviço cadastrado com esse nome."
            );
        }
    }
}