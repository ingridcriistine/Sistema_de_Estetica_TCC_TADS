package tcc.sistema_estetica.Services;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import tcc.sistema_estetica.DTOs.Response.DashboardCategoriaResponseDTO;
import tcc.sistema_estetica.DTOs.Response.DashboardMensalCategoriaResponseDTO;
import tcc.sistema_estetica.DTOs.Response.DashboardPeriodoResponseDTO;
import tcc.sistema_estetica.DTOs.Response.DashboardServicoResponseDTO;
import tcc.sistema_estetica.Models.Agendamento;
import tcc.sistema_estetica.Models.Categoria;
import tcc.sistema_estetica.Models.Servico;
import tcc.sistema_estetica.Repositories.AgendamentoRepository;
import tcc.sistema_estetica.Repositories.CategoriaRepository;
import tcc.sistema_estetica.Repositories.ServicoRepository;

@Service
public class DashboardFinanceiroService {

    private final AgendamentoRepository agendamentoRepository;
    private final CategoriaRepository categoriaRepository;
    private final ServicoRepository servicoRepository;

    public DashboardFinanceiroService(
            AgendamentoRepository agendamentoRepository,
            CategoriaRepository categoriaRepository,
            ServicoRepository servicoRepository
    ) {
        this.agendamentoRepository = agendamentoRepository;
        this.categoriaRepository = categoriaRepository;
        this.servicoRepository = servicoRepository;
    }

    public DashboardPeriodoResponseDTO buscarPeriodoPadrao() {
        LocalDate primeiraData = agendamentoRepository.findPrimeiraDataPaga();
        LocalDate ultimaData = agendamentoRepository.findUltimaDataPaga();

        LocalDate referencia = ultimaData != null ? ultimaData : LocalDate.now();
        YearMonth mesReferencia = YearMonth.from(referencia);

        return new DashboardPeriodoResponseDTO(
                mesReferencia.atDay(1),
                mesReferencia.atEndOfMonth(),
                primeiraData,
                ultimaData
        );
    }

    public List<DashboardCategoriaResponseDTO> buscarFaturamentoPorCategoria(
            LocalDate dataInicial, LocalDate dataFim
    ) {
        List<Agendamento> agendamentos
                = agendamentoRepository.findByPagoTrueAndDataBetween(dataInicial, dataFim);

        Map<Long, BigDecimal> faturamentoPorCategoria = new HashMap<>();

        for (Agendamento agendamento : agendamentos) {
            Categoria categoria = agendamento.getServico().getCategoria();

            BigDecimal desconto = agendamento.getDesconto() != null
                    ? agendamento.getDesconto()
                    : BigDecimal.ZERO;

            BigDecimal valorRecebido = agendamento.getValor().subtract(desconto);

            faturamentoPorCategoria.merge(
                    categoria.getIdCategoria(),
                    valorRecebido,
                    BigDecimal::add
            );
        }

        return categoriaRepository.findAllByOrderByIdCategoriaAsc()
                .stream()
                .map(categoria -> new DashboardCategoriaResponseDTO(
                        categoria.getIdCategoria(),
                        categoria.getDescricao(),
                        categoria.getCor(),
                        faturamentoPorCategoria.getOrDefault(
                                categoria.getIdCategoria(),
                                BigDecimal.ZERO
                        )
                ))
                .toList();
    }

    public List<DashboardServicoResponseDTO> buscarFaturamentoPorServico(
            LocalDate dataInicial, LocalDate dataFim
    ) {
        List<Agendamento> agendamentos
                = agendamentoRepository.findByPagoTrueAndDataBetween(dataInicial, dataFim);

        Map<Long, BigDecimal> faturamentoPorServico = new HashMap<>();

        for (Agendamento agendamento : agendamentos) {
            Servico servico = agendamento.getServico();

            BigDecimal desconto = agendamento.getDesconto() != null
                    ? agendamento.getDesconto()
                    : BigDecimal.ZERO;

            BigDecimal valorRecebido = agendamento.getValor().subtract(desconto);

            faturamentoPorServico.merge(
                    servico.getIdServico(),
                    valorRecebido,
                    BigDecimal::add
            );
        }

        return servicoRepository.findAllByOrderByIdServicoAsc()
                .stream()
                .map(servico -> new DashboardServicoResponseDTO(
                        servico.getIdServico(),
                        servico.getNome(),
                        servico.getCategoria().getIdCategoria(),
                        servico.getCategoria().getDescricao(),
                        servico.getCategoria().getCor(),
                        faturamentoPorServico.getOrDefault(
                                servico.getIdServico(),
                                BigDecimal.ZERO
                        )
                ))
                .toList();
    }

    public List<DashboardMensalCategoriaResponseDTO> buscarFaturamentoMensalPorCategoria( LocalDate dataInicial, LocalDate dataFim) 
    {
        List<Agendamento> agendamentos
                = agendamentoRepository.findByPagoTrueAndDataBetween(dataInicial, dataFim);

        List<Categoria> categorias
                = categoriaRepository.findAllByOrderByIdCategoriaAsc();

        Map<YearMonth, Map<Long, BigDecimal>> faturamentoPorMes = new HashMap<>();

        for (Agendamento agendamento : agendamentos) {

            YearMonth mes = YearMonth.from(agendamento.getData());

            Categoria categoria = agendamento.getServico().getCategoria();

            BigDecimal desconto = agendamento.getDesconto() != null
                    ? agendamento.getDesconto()
                    : BigDecimal.ZERO;

            BigDecimal valorRecebido = agendamento.getValor().subtract(desconto);

            faturamentoPorMes
                    .computeIfAbsent(mes, chave -> new HashMap<>())
                    .merge(
                            categoria.getIdCategoria(),
                            valorRecebido,
                            BigDecimal::add
                    );
        }

        List<DashboardMensalCategoriaResponseDTO> resultado = new ArrayList<>();

        YearMonth mesInicial = YearMonth.from(dataInicial);
        YearMonth mesFinal = YearMonth.from(dataFim);

        for (YearMonth mes = mesInicial; !mes.isAfter(mesFinal); mes = mes.plusMonths(1)) {

            for (Categoria categoria : categorias) {

                BigDecimal valor = faturamentoPorMes
                        .getOrDefault(mes, Map.of())
                        .getOrDefault(categoria.getIdCategoria(), BigDecimal.ZERO);

                resultado.add(new DashboardMensalCategoriaResponseDTO(
                        mes.toString(),
                        categoria.getIdCategoria(),
                        categoria.getDescricao(),
                        categoria.getCor(),
                        valor
                ));
            }
        }

        return resultado;
    }
}
