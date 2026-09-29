package tcc.sistema_estetica.Repositories;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import tcc.sistema_estetica.Models.Agendamento;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {

    List<Agendamento> findByClienteIdCliente(Long idCliente);

    List<Agendamento> findByServicoIdServico(Long idServico);

    List<Agendamento> findByData(LocalDate data);

    List<Agendamento> findByDataBetween(LocalDate dataInicio, LocalDate dataFim);

    List<Agendamento> findBySessaoIdSessao(Long idSessao);

    List<Agendamento> findBySessaoIdPacote(Long idPacote);

    List<Agendamento> findByPagoTrueAndDataBetween(LocalDate dataInicial, LocalDate dataFim);
}
