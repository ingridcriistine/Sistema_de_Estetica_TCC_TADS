package tcc.sistema_estetica.Services;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

import org.hibernate.envers.AuditReader;
import org.hibernate.envers.AuditReaderFactory;
import org.hibernate.envers.DefaultRevisionEntity;
import org.hibernate.envers.RevisionType;
import org.hibernate.envers.query.AuditEntity;
import org.springframework.stereotype.Service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import tcc.sistema_estetica.DTOs.Response.HistoricoEstoqueResponseDTO;
import tcc.sistema_estetica.Models.Estoque;

@Service
public class HistoricoEstoqueService {

    @PersistenceContext
    private EntityManager entityManager;

    public List<HistoricoEstoqueResponseDTO> listarHistorico() {

        AuditReader auditReader = AuditReaderFactory.get(entityManager);

        List<Object[]> revisoes = auditReader
            .createQuery()
            .forRevisionsOfEntity(Estoque.class, false, true)
            .addOrder(AuditEntity.revisionNumber().desc())
            .getResultList();

        return revisoes.stream()
            .map(this::converterParaDTO)
            .toList();
    }

    private HistoricoEstoqueResponseDTO converterParaDTO(Object[] revisao) {
        Estoque estoque = (Estoque) revisao[0];

        DefaultRevisionEntity revision =
            (DefaultRevisionEntity) revisao[1];

        RevisionType tipo = (RevisionType) revisao[2];

        HistoricoEstoqueResponseDTO dto =
            new HistoricoEstoqueResponseDTO();

        if (estoque.getProduto() != null) {
            dto.setIdProduto(estoque.getProduto().getIdProduto());
            dto.setProduto(estoque.getProduto().getNome());
            dto.setDescricao(estoque.getProduto().getDescricao());
        }
        dto.setIdEstoque(estoque.getIdEstoque());
        dto.setQuantidade(estoque.getQuantidade());
        dto.setDataEntrada(estoque.getDataEntrada());
        dto.setDataValidade(estoque.getDataValidade());
        dto.setNumeroRevisao((long) revision.getId());  
        dto.setDataHora(
            LocalDateTime.ofInstant(
                Instant.ofEpochMilli(revision.getTimestamp()),
                ZoneId.systemDefault()
            )
        );

        dto.setTipoOperacao(switch (tipo) {
            case ADD -> "Adicionado";
            case MOD -> "Alterado";
            case DEL -> "Excluído";
        });

        return dto;
    }
}