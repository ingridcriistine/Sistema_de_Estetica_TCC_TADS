package tcc.sistema_estetica.Repositories;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import tcc.sistema_estetica.Models.Agendamento;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {

    List<Agendamento> findByClienteIdCliente(Long idCliente);

    List<Agendamento> findByServicoIdServico(Long idServico);

    List<Agendamento> findByData(LocalDate data);

    List<Agendamento> findByDataBetween(LocalDate dataInicio, LocalDate dataFim);

    List<Agendamento> findBySessaoIdPacote(Long idPacote);

    List<Agendamento> findByPagoTrueAndDataBetween(LocalDate dataInicial, LocalDate dataFim);

    @Query("SELECT MIN(a.data) FROM Agendamento a WHERE a.pago = true")
    LocalDate findPrimeiraDataPaga();

    @Query("SELECT MAX(a.data) FROM Agendamento a WHERE a.pago = true")
    LocalDate findUltimaDataPaga();

    @Query("""
        SELECT CASE WHEN COUNT(a) > 0 THEN true ELSE false END
        FROM Agendamento a
        WHERE a.data = :data
        AND a.horaInicio < :horaFim
        AND a.horaFim > :horaInicio
        AND (:idIgnorado IS NULL OR a.idAgendamento <> :idIgnorado)
    """)
    boolean existeConflito(@Param("data") LocalDate data, @Param("horaInicio") LocalTime horaInicio, @Param("horaFim") LocalTime horaFim, @Param("idIgnorado") Long idIgnorado);
}
