package tcc.sistema_estetica.Services;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import tcc.sistema_estetica.DTOs.SessaoDTO;
import tcc.sistema_estetica.Models.Agendamento;
import tcc.sistema_estetica.Models.Sessao;
import tcc.sistema_estetica.Repositories.SessaoRepository;

@Service
public class SessaoService {

    private static final String MENSAGEM_PACOTE_SEM_SESSOES =
            "O pacote deve possuir pelo menos uma sessão.";

    private static final String MENSAGEM_HORARIOS_SOBREPOSTOS =
            "As sessões do mesmo pacote não podem possuir horários sobrepostos. Altere os horários para continuar.";

    private final SessaoRepository sessaoRepository;

    public SessaoService(SessaoRepository sessaoRepository) {
        this.sessaoRepository = sessaoRepository;
    }

    public void validarQuantidadeSessoes(List<SessaoDTO> sessoes) {

        if (sessoes == null || sessoes.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    MENSAGEM_PACOTE_SEM_SESSOES
            );
        }
    }

    public void validarHorariosSessoes(List<SessaoDTO> sessoes) {

        if (existeConflitoEntreSessoes(sessoes)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    MENSAGEM_HORARIOS_SOBREPOSTOS
            );
        }
    }

    public Long gerarIdPacote() {
        return UUID.randomUUID()
                .getMostSignificantBits() & Long.MAX_VALUE;
    }

    public Sessao criarSessao(int quantidade, int numeroSessao, Long idPacote) {
        return new Sessao(quantidade, numeroSessao, idPacote);
    }

    public void vincularAgendamento(Sessao sessao, Agendamento agendamento) {
        sessao.setAgendamento(agendamento);
    }

    public void excluir(Sessao sessao) {
        if (sessao != null) {
            sessaoRepository.delete(sessao);
        }
    }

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
}
