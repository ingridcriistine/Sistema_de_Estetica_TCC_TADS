package tcc.sistema_estetica.Services;

import java.util.List;

import org.springframework.stereotype.Service;

import br.com.caelum.stella.validation.CPFValidator;
import tcc.sistema_estetica.DTOs.ClienteDTO;
import tcc.sistema_estetica.DTOs.Response.ClienteResponseDTO;
import tcc.sistema_estetica.Exceptions.ClienteAlreadyExistsException;
import tcc.sistema_estetica.Exceptions.ClienteNotFoundException;
import tcc.sistema_estetica.Models.Cliente;
import tcc.sistema_estetica.Repositories.ClienteRepository;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    private ClienteResponseDTO toResponseDTO(Cliente cliente) {
        return new ClienteResponseDTO(
                cliente.getIdCliente(),
                cliente.getNome(),
                cliente.getDataNasc(),
                cliente.getTelefone(),
                cliente.getCpf(),
                cliente.getCep(),
                cliente.getLogradouro(),
                cliente.getCidade(),
                cliente.getEstado(),
                cliente.getNumero(),
                cliente.getEmail()
        );
    }

    public List<ClienteResponseDTO> listarTodos() {
        return clienteRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public ClienteResponseDTO buscarPorId(Long id) {
        Cliente cliente = buscarEntidadePorId(id);
        return toResponseDTO(cliente);
    }

    public List<ClienteResponseDTO> buscarPorNome(String nome) {
        return clienteRepository.findByNomeContainingIgnoreCase(nome)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public ClienteResponseDTO buscarPorCpf(String cpf) {
        Cliente cliente = clienteRepository.findByCpf(cpf)
                .orElseThrow(()
                        -> new ClienteNotFoundException("Cliente não encontrado."));

        return toResponseDTO(cliente);
    }

    public ClienteResponseDTO cadastrar(ClienteDTO dto) {

        String cpfValidado = validarCpf(dto.getCpf());
        verificarCpfDuplicado(cpfValidado);

        Cliente cliente = new Cliente(
                dto.getNome(),
                dto.getDataNasc(),
                dto.getTelefone(),
                cpfValidado,
                dto.getCep(),
                dto.getLogradouro(),
                dto.getCidade(),
                dto.getEstado(),
                dto.getNumero(),
                dto.getEmail()
        );

        Cliente clienteSalvo = clienteRepository.save(cliente);

        return toResponseDTO(clienteSalvo);
    }

    public ClienteResponseDTO atualizar(Long id, ClienteDTO dto) {

        String cpfValidado = validarCpf(dto.getCpf());
        Cliente cliente = buscarEntidadePorId(id);

        if (!cliente.getCpf().equals(cpfValidado)) {
            verificarCpfDuplicado(cpfValidado);
        }

        cliente.setNome(dto.getNome());
        cliente.setDataNasc(dto.getDataNasc());
        cliente.setTelefone(dto.getTelefone());
        cliente.setCpf(cpfValidado);
        cliente.setCep(dto.getCep());
        cliente.setLogradouro(dto.getLogradouro());
        cliente.setCidade(dto.getCidade());
        cliente.setEstado(dto.getEstado());
        cliente.setNumero(dto.getNumero());
        cliente.setEmail(dto.getEmail());

        Cliente clienteAtualizado = clienteRepository.save(cliente);

        return toResponseDTO(clienteAtualizado);
    }

    public void excluir(Long id) {

        Cliente cliente = buscarEntidadePorId(id);

        if (cliente.getAgendamentos() != null
                && !cliente.getAgendamentos().isEmpty()) {

            throw new IllegalStateException(
                    "Não é possível excluir o cliente pois existem agendamentos vinculados."
            );
        }

        clienteRepository.delete(cliente);
    }

    private Cliente buscarEntidadePorId(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(()
                        -> new ClienteNotFoundException("Cliente não encontrado."));
    }

    private void verificarCpfDuplicado(String cpf) {

        if (clienteRepository.findByCpf(cpf).isPresent()) {
            throw new ClienteAlreadyExistsException(
                    "Já existe um cliente cadastrado com esse CPF."
            );
        }
    }

    private String validarCpf(String cpf) {
        if (cpf == null || cpf.isBlank()) {
            throw new IllegalArgumentException("CPF inválido.");
        }

        String cpfLimpo = cpf.replaceAll("\\D", "");

        try {
            new CPFValidator().assertValid(cpfLimpo);
        } catch (Exception e) {
            throw new IllegalArgumentException("CPF inválido.");
        }

        return cpfLimpo;
    }
}
