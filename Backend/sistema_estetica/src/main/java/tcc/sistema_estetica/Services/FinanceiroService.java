package tcc.sistema_estetica.Services;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Month;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import tcc.sistema_estetica.DTOs.Response.FaturamentoPorMesCategoriaResponseDTO;
import tcc.sistema_estetica.DTOs.Response.FaturamentoPorServicoResponseDTO;
import tcc.sistema_estetica.Models.Agendamento;
import tcc.sistema_estetica.Repositories.AgendamentoRepository;

@Service
public class FinanceiroService {

    private final AgendamentoRepository agendamentoRepository;

    public FinanceiroService(AgendamentoRepository agendamentoRepository) {
        this.agendamentoRepository = agendamentoRepository;
    }

    // FATURAMENTO POR SERVIÇO

    public List<FaturamentoPorServicoResponseDTO> faturamentoPorServico(
            LocalDate dataInicial,
            LocalDate dataFim) {

        List<Agendamento> agendamentos =
                agendamentoRepository.findByPagoTrueAndDataBetween(
                        dataInicial,
                        dataFim);

        Map<String, BigDecimal> faturamentoPorServico =
                agendamentos.stream()
                        .collect(Collectors.groupingBy(
                                agendamento -> agendamento.getServico().getNome(),
                                Collectors.reducing(
                                        BigDecimal.ZERO,
                                        Agendamento::getValor,
                                        BigDecimal::add
                                )
                        ));

        return faturamentoPorServico.entrySet()
                .stream()
                .map(item -> new FaturamentoPorServicoResponseDTO(
                        item.getKey(),
                        item.getValue()
                ))
                .toList();
    }

    // FATURAMENTO POR MÊS E CATEGORIA

    public List<FaturamentoPorMesCategoriaResponseDTO> faturamentoPorMesCategoria(
            LocalDate dataInicial,
            LocalDate dataFim) {

        List<Agendamento> agendamentos =
                agendamentoRepository.findByPagoTrueAndDataBetween(
                        dataInicial,
                        dataFim);

        Map<String, BigDecimal> faturamento =
                agendamentos.stream()
                        .collect(Collectors.groupingBy(
                                agendamento ->
                                        agendamento.getData().getMonth()
                                                + "-" +
                                        agendamento.getServico()
                                                .getCategoria()
                                                .getDescricao(),

                                Collectors.reducing(
                                        BigDecimal.ZERO,
                                        Agendamento::getValor,
                                        BigDecimal::add
                                )
                        ));

        return faturamento.entrySet()
                .stream()
                .map(item -> {

                    String[] partes = item.getKey().split("-", 2);

                    Month mes = Month.valueOf(partes[0]);

                    String categoria = partes[1];

                    return new FaturamentoPorMesCategoriaResponseDTO(
                            mes.toString(),
                            categoria,
                            item.getValue()
                    );
                })
                .toList();
    }
}