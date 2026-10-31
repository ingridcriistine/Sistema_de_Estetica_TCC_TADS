package tcc.sistema_estetica.Services;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import tcc.sistema_estetica.DTOs.AgendamentoDTO;
import tcc.sistema_estetica.DTOs.AgendamentoPacoteDTO;
import tcc.sistema_estetica.DTOs.Response.AgendamentoResponseDTO;
import tcc.sistema_estetica.DTOs.SessaoDTO;
import tcc.sistema_estetica.Exceptions.AgendamentoNotFoundException;
import tcc.sistema_estetica.Exceptions.ClienteNotFoundException;
import tcc.sistema_estetica.Exceptions.ServicoNotFoundException;
import tcc.sistema_estetica.Models.Agendamento;
import tcc.sistema_estetica.Models.Cliente;
import tcc.sistema_estetica.Models.Servico;
import tcc.sistema_estetica.Models.Sessao;
import tcc.sistema_estetica.Repositories.AgendamentoRepository;
import tcc.sistema_estetica.Repositories.ClienteRepository;
import tcc.sistema_estetica.Repositories.ServicoRepository;

@Service
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepository;
    private final ClienteRepository clienteRepository;
    private final ServicoRepository servicoRepository;

    public AgendamentoService(
            AgendamentoRepository agendamentoRepository,
            ClienteRepository clienteRepository,
            ServicoRepository servicoRepository) {

        this.agendamentoRepository = agendamentoRepository;
        this.clienteRepository = clienteRepository;
        this.servicoRepository = servicoRepository;
    }

    // LISTAR TODOS
    public List<AgendamentoResponseDTO> listarTodos() {

        return agendamentoRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    // BUSCAR POR ID
    public AgendamentoResponseDTO buscarPorId(Long id) {

        Agendamento agendamento = buscarEntidadePorId(id);

        return toResponseDTO(agendamento);
    }

    // BUSCAR POR CLIENTE
    public List<AgendamentoResponseDTO> buscarPorCliente(Long idCliente) {

        return agendamentoRepository.findByClienteIdCliente(idCliente)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    // BUSCAR POR SERVIÇO
    public List<AgendamentoResponseDTO> buscarPorServico(Long idServico) {

        return agendamentoRepository.findByServicoIdServico(idServico)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    // BUSCAR POR DATA
    public List<AgendamentoResponseDTO> buscarPorData(LocalDate data) {
        return agendamentoRepository.findByData(data)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    // BUSCAR POR PERÍODO
    public List<AgendamentoResponseDTO> buscarPorPeriodo(
            LocalDate dataInicio,
            LocalDate dataFim) {

        return agendamentoRepository
                .findByDataBetween(dataInicio, dataFim)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    // CADASTRAR AGENDAMENTO ÚNICO
    public AgendamentoResponseDTO cadastrar(AgendamentoDTO dto) {

        Cliente cliente = clienteRepository.findById(dto.getIdCliente())
                .orElseThrow(()
                        -> new ClienteNotFoundException(
                                "Cliente não encontrado."));

        Servico servico = servicoRepository.findById(dto.getIdServico())
                .orElseThrow(()
                        -> new ServicoNotFoundException(
                                "Serviço não encontrado."));

        // O valor vem do preço cadastrado no serviço.
        BigDecimal valor = servico.getPreco();

        Agendamento agendamento = new Agendamento(
                dto.getData(),
                dto.getHoraInicio(),
                dto.getHoraFim(),
                dto.getDescricao(),
                valor,
                false,
                false,
                dto.getDesconto(),
                cliente,
                servico,
                null
        );

        Agendamento salvo = agendamentoRepository.save(agendamento);

        return toResponseDTO(salvo);
    }

    // CADASTRAR PACOTE DE SESSÕES
    public List<AgendamentoResponseDTO> cadastrarPacote(
            AgendamentoPacoteDTO dto) {

        Cliente cliente = clienteRepository.findById(dto.getIdCliente())
                .orElseThrow(()
                        -> new ClienteNotFoundException(
                                "Cliente não encontrado."));

        Servico servico = servicoRepository.findById(dto.getIdServico())
                .orElseThrow(()
                        -> new ServicoNotFoundException(
                                "Serviço não encontrado."));

        BigDecimal valor = servico.getPreco();

        /*
         * O idPacote serve somente para identificar
         * quais sessões pertencem ao mesmo pacote.
         */
        Long idPacote = gerarIdPacote();

        int quantidadeSessoes = dto.getSessoes().size();

        List<AgendamentoResponseDTO> agendamentos = new ArrayList<>();

        for (int i = 0; i < quantidadeSessoes; i++) {

            SessaoDTO sessaoDTO = dto.getSessoes().get(i);

            Sessao sessao = new Sessao(
                    quantidadeSessoes,
                    i + 1,
                    idPacote
            );

            Agendamento agendamento = new Agendamento(
                    sessaoDTO.getData(),
                    sessaoDTO.getHoraInicio(),
                    sessaoDTO.getHoraFim(),
                    dto.getDescricao(),
                    valor,
                    false,
                    false,
                    dto.getDesconto(),
                    cliente,
                    servico,
                    sessao
            );

            sessao.setAgendamento(agendamento);

            Agendamento salvo = agendamentoRepository.save(agendamento);

            agendamentos.add(toResponseDTO(salvo));
        }

        return agendamentos;
    }

    // ATUALIZAR
    public AgendamentoResponseDTO atualizar(
            Long id,
            AgendamentoDTO dto) {

        Agendamento agendamento = buscarEntidadePorId(id);

        Cliente cliente = clienteRepository.findById(dto.getIdCliente())
                .orElseThrow(()
                        -> new ClienteNotFoundException(
                                "Cliente não encontrado."));

        Servico servico = servicoRepository.findById(dto.getIdServico())
                .orElseThrow(()
                        -> new ServicoNotFoundException(
                                "Serviço não encontrado."));

        agendamento.setData(dto.getData());
        agendamento.setHoraInicio(dto.getHoraInicio());
        agendamento.setHoraFim(dto.getHoraFim());
        agendamento.setDescricao(dto.getDescricao());
        agendamento.setDesconto(dto.getDesconto());
        agendamento.setCliente(cliente);
        agendamento.setServico(servico);
        agendamento.setPago(dto.getPago());
        agendamento.setFinalizado(dto.getFinalizado());

        // Atualiza o valor caso o preço do serviço tenha mudado.
        agendamento.setValor(servico.getPreco());

        Agendamento atualizado = agendamentoRepository.save(agendamento);

        return toResponseDTO(atualizado);
    }

    // EXCLUIR
    public void excluir(Long id) {

        Agendamento agendamento = buscarEntidadePorId(id);

        agendamentoRepository.delete(agendamento);
    }

    // BUSCAR ENTIDADE
    private Agendamento buscarEntidadePorId(Long id) {

        return agendamentoRepository.findById(id)
                .orElseThrow(()
                        -> new AgendamentoNotFoundException(
                                "Agendamento não encontrado."));
    }

    // GERAR ID DO PACOTE
    private Long gerarIdPacote() {

        return UUID.randomUUID()
                .getMostSignificantBits() & Long.MAX_VALUE;
    }

    // CONVERTER PARA RESPONSE DTO
    private AgendamentoResponseDTO toResponseDTO(
            Agendamento agendamento) {

        Sessao sessao = agendamento.getSessao();

        Long idSessao = null;
        int numeroSessao = 0;
        int quantidadeSessoes = 0;
        Long idPacote = null;

        if (sessao != null) {

            idSessao = sessao.getIdSessao();
            numeroSessao = sessao.getNumeroSessao();
            quantidadeSessoes = sessao.getQuantidade();
            idPacote = sessao.getIdPacote();
        }

        return new AgendamentoResponseDTO(
                agendamento.getIdAgendamento(),
                agendamento.getData(),
                agendamento.getHoraInicio(),
                agendamento.getHoraFim(),
                agendamento.getDescricao(),
                agendamento.getValor(),
                agendamento.getDesconto(),
                agendamento.isFinalizado(),
                agendamento.isPago(),
                agendamento.getCliente().getIdCliente(),
                agendamento.getCliente().getNome(),
                agendamento.getServico().getIdServico(),
                agendamento.getServico().getNome(),
                idSessao,
                numeroSessao,
                quantidadeSessoes,
                idPacote
        );
    }
}
