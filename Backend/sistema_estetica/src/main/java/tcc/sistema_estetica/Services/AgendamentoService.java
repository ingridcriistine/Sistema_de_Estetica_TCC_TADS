package tcc.sistema_estetica.Services;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import jakarta.transaction.Transactional;
import tcc.sistema_estetica.DTOs.AgendamentoDTO;
import tcc.sistema_estetica.DTOs.AgendamentoPacoteDTO;
import tcc.sistema_estetica.DTOs.Response.AgendamentoResponseDTO;
import tcc.sistema_estetica.DTOs.SessaoDTO;
import tcc.sistema_estetica.Exceptions.AgendamentoConflitoException;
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
import tcc.sistema_estetica.Repositories.SessaoRepository;

@Service
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepository;
    private final ClienteRepository clienteRepository;
    private final ServicoRepository servicoRepository;
    private final SessaoRepository sessaoRepository;

    public AgendamentoService(
            AgendamentoRepository agendamentoRepository,
            ClienteRepository clienteRepository,
            ServicoRepository servicoRepository,
            SessaoRepository sessaoRepository) {

        this.agendamentoRepository = agendamentoRepository;
        this.clienteRepository = clienteRepository;
        this.servicoRepository = servicoRepository;
        this.sessaoRepository = sessaoRepository;
    }

    public List<AgendamentoResponseDTO> listarTodos() {

        return agendamentoRepository.findAll()
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public AgendamentoResponseDTO buscarPorId(Long id) {

        Agendamento agendamento = buscarEntidadePorId(id);

        return toResponseDTO(agendamento);
    }

    public List<AgendamentoResponseDTO> buscarPorCliente(Long idCliente) {

        return agendamentoRepository.findByClienteIdCliente(idCliente)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public List<AgendamentoResponseDTO> buscarPorServico(Long idServico) {

        return agendamentoRepository.findByServicoIdServico(idServico)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public List<AgendamentoResponseDTO> buscarPorData(LocalDate data) {
        return agendamentoRepository.findByData(data)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public List<AgendamentoResponseDTO> buscarPorPeriodo(
            LocalDate dataInicio,
            LocalDate dataFim) {

        return agendamentoRepository
                .findByDataBetween(dataInicio, dataFim)
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    public AgendamentoResponseDTO cadastrar(AgendamentoDTO dto) {

        Cliente cliente = clienteRepository.findById(dto.getIdCliente())
                .orElseThrow(()
                        -> new ClienteNotFoundException(
                                "Cliente não encontrado."));

        Servico servico = servicoRepository.findById(dto.getIdServico())
                .orElseThrow(()
                        -> new ServicoNotFoundException(
                                "Serviço não encontrado."));

        String nomeClienteHistorico = cliente.getNome();
        String nomeServicoHistorico = servico.getNome();

        // O valor vem do preço cadastrado no serviço.
        BigDecimal valor = servico.getPreco();

        verificarConflito(dto.getData(), dto.getHoraInicio(), dto.getHoraFim(), null, dto.getConfirmarConflito());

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
        agendamento.setNomeClienteHistorico(nomeClienteHistorico);
        agendamento.setNomeServicoHistorico(nomeServicoHistorico);

        Agendamento salvo = agendamentoRepository.save(agendamento);

        return toResponseDTO(salvo);
    }

    @Transactional
    public List<AgendamentoResponseDTO> cadastrarPacote(AgendamentoPacoteDTO dto) {

        if (dto.getSessoes() == null || dto.getSessoes().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "O pacote deve possuir pelo menos uma sessão."
            );
        }

        Cliente cliente = clienteRepository.findById(dto.getIdCliente())
                .orElseThrow(()
                        -> new ClienteNotFoundException(
                                "Cliente não encontrado."));

        Servico servico = servicoRepository.findById(dto.getIdServico())
                .orElseThrow(()
                        -> new ServicoNotFoundException(
                                "Serviço não encontrado."));

        if (existeConflitoEntreSessoes(dto.getSessoes())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "As sessões do mesmo pacote não podem possuir horários sobrepostos. Altere os horários para continuar."
            );
        }

        for (SessaoDTO sessao : dto.getSessoes()) {
            verificarConflito(
                    sessao.getData(),
                    sessao.getHoraInicio(),
                    sessao.getHoraFim(),
                    null,
                    dto.getConfirmarConflito()
            );
        }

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

            agendamento.setNomeClienteHistorico(cliente.getNome());
            agendamento.setNomeServicoHistorico(servico.getNome());

            sessao.setAgendamento(agendamento);

            Agendamento salvo = agendamentoRepository.save(agendamento);

            agendamentos.add(toResponseDTO(salvo));
        }

        return agendamentos;
    }

    @Transactional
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

        verificarConflito(dto.getData(), dto.getHoraInicio(), dto.getHoraFim(), id, dto.getConfirmarConflito());

        agendamento.setData(dto.getData());
        agendamento.setHoraInicio(dto.getHoraInicio());
        agendamento.setHoraFim(dto.getHoraFim());
        agendamento.setDescricao(dto.getDescricao());
        agendamento.setDesconto(dto.getDesconto());
        agendamento.setCliente(cliente);
        agendamento.setServico(servico);
        agendamento.setPago(dto.getPago());
        agendamento.setFinalizado(dto.getFinalizado());
        agendamento.setNomeClienteHistorico(cliente.getNome());
        agendamento.setNomeServicoHistorico(servico.getNome());
        agendamento.setValor(servico.getPreco());

        Agendamento atualizado = agendamentoRepository.save(agendamento);

        return toResponseDTO(atualizado);
    }

    @Transactional
    public void excluir(Long id) {

        Agendamento agendamento = buscarEntidadePorId(id);

        if (agendamento.isPago()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Não é possível excluir um agendamento que já foi pago."
            );
        }

        if (agendamento.isFinalizado()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Não é possível excluir um agendamento que já foi realizado."
            );
        }

        Sessao sessao = agendamento.getSessao();

        agendamentoRepository.delete(agendamento);

        if (sessao != null) {
            sessaoRepository.delete(sessao);
        }
    }

    @Transactional
    public void excluirPacote(Long idPacote) {
        List<Agendamento> agendamentos
                = agendamentoRepository.findBySessaoIdPacote(idPacote);

        if (agendamentos.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Pacote não encontrado."
            );
        }

        boolean possuiPagamento = agendamentos.stream()
                .anyMatch(Agendamento::isPago);

        if (possuiPagamento) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Não é possível excluir o pacote porque existe uma ou mais sessões pagas."
            );
        }

        boolean possuiSessaoRealizada = agendamentos.stream()
                .anyMatch(Agendamento::isFinalizado);

        if (possuiSessaoRealizada) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Não é possível excluir o pacote porque existe uma ou mais sessões realizadas."
            );
        }

        for (Agendamento agendamento : agendamentos) {
            Sessao sessao = agendamento.getSessao();

            agendamentoRepository.delete(agendamento);

            if (sessao != null) {
                sessaoRepository.delete(sessao);
            }
        }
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

    private void verificarConflito(LocalDate data, LocalTime horaInicio, LocalTime horaFim, Long idIgnorado, Boolean confirmarConflito) {

        boolean existeConflito = agendamentoRepository.existeConflito(
                data,
                horaInicio,
                horaFim,
                idIgnorado
        );

        if (existeConflito && !Boolean.TRUE.equals(confirmarConflito)) {
            throw new AgendamentoConflitoException(
                    "Já existe um agendamento nesse horário. Deseja confirmar mesmo assim?"
            );
        }
    }

    // VERIFICAR CONFLITOS ENTRE SESSÕES DO MESMO PACOTE
    private boolean existeConflitoEntreSessoes(List<SessaoDTO> sessoes) {

        for (int i = 0; i < sessoes.size(); i++) {

            SessaoDTO sessaoAtual = sessoes.get(i);

            for (int j = i + 1; j < sessoes.size(); j++) {

                SessaoDTO proximaSessao = sessoes.get(j);

                if (!sessaoAtual.getData().equals(proximaSessao.getData())) {
                    continue;
                }

                boolean sobrepoe
                        = sessaoAtual.getHoraInicio().isBefore(proximaSessao.getHoraFim())
                        && sessaoAtual.getHoraFim().isAfter(proximaSessao.getHoraInicio());

                if (sobrepoe) {
                    return true;
                }
            }
        }

        return false;
    }

    public List<AgendamentoResponseDTO> buscarPorPacote(Long idPacote) {
        return agendamentoRepository.findBySessaoIdPacote(idPacote)
                .stream()
                .map(this::toResponseDTO)
                .sorted((a, b)
                        -> Integer.compare(a.getNumeroSessao(), b.getNumeroSessao()))
                .toList();
    }
}
