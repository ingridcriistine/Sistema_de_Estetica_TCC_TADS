package tcc.sistema_estetica.Services;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.envers.AuditReader;
import org.hibernate.envers.AuditReaderFactory;
import org.hibernate.envers.DefaultRevisionEntity;
import org.hibernate.envers.RevisionType;
import org.springframework.stereotype.Service;

import jakarta.persistence.EntityManager;
import tcc.sistema_estetica.DTOs.Response.HistoricoAgendamentoResponseDTO;
import tcc.sistema_estetica.Models.Agendamento;

@Service
public class HistoricoAgendamentoService {

    private final EntityManager entityManager;

    public HistoricoAgendamentoService(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public List<HistoricoAgendamentoResponseDTO> listarHistorico() {
        AuditReader auditReader = AuditReaderFactory.get(entityManager);

        List<Object[]> revisoes = auditReader
                .createQuery()
                .forRevisionsOfEntity(Agendamento.class, false, true)
                .getResultList();

        List<HistoricoAgendamentoResponseDTO> historico = new ArrayList<>();

        for (Object[] revisao : revisoes) {
            Agendamento agendamento = (Agendamento) revisao[0];
            DefaultRevisionEntity revisaoEntity = (DefaultRevisionEntity) revisao[1];
            RevisionType tipo = (RevisionType) revisao[2];

            LocalDateTime dataModificacao = LocalDateTime.ofInstant(
                    Instant.ofEpochMilli(revisaoEntity.getTimestamp()),
                    ZoneId.systemDefault()
            );

            String tipoAlteracao = switch (tipo) {
                case ADD ->
                    "Inclusão";
                case MOD ->
                    "Modificação";
                case DEL ->
                    "Exclusão";
            };

            // Se for uma exclusão, recupera os dados da última revisão
            if (tipo == RevisionType.DEL) {
                List<Number> revisoesAgendamento = auditReader.getRevisions(
                        Agendamento.class,
                        agendamento.getIdAgendamento()
                );

                int indice = -1;

                for (int i = 0; i < revisoesAgendamento.size(); i++) {
                    if (revisoesAgendamento.get(i).intValue() == revisaoEntity.getId()) {
                        indice = i;
                        break;
                    }
                }

                if (indice > 0) {
                    Number revisaoAnterior = revisoesAgendamento.get(indice - 1);

                    agendamento = auditReader.find(
                            Agendamento.class,
                            agendamento.getIdAgendamento(),
                            revisaoAnterior
                    );
                }
            }

            BigDecimal valorComDesconto = agendamento.getValor()
                    .subtract(agendamento.getDesconto());

            historico.add(new HistoricoAgendamentoResponseDTO(
                    agendamento.getIdAgendamento(),
                    agendamento.getData(),
                    agendamento.getNomeClienteHistorico(),
                    agendamento.getNomeServicoHistorico(),
                    agendamento.getValor(),
                    agendamento.getDesconto(),
                    valorComDesconto,
                    agendamento.isPago(),
                    agendamento.isFinalizado(),
                    dataModificacao,
                    tipoAlteracao
            ));
        }

        return historico;
    }
}
