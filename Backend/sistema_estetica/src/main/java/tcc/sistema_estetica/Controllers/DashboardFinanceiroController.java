package tcc.sistema_estetica.Controllers;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import tcc.sistema_estetica.DTOs.Response.DashboardCategoriaResponseDTO;
import tcc.sistema_estetica.DTOs.Response.DashboardMensalCategoriaResponseDTO;
import tcc.sistema_estetica.DTOs.Response.DashboardPeriodoResponseDTO;
import tcc.sistema_estetica.DTOs.Response.DashboardServicoResponseDTO;
import tcc.sistema_estetica.Services.DashboardFinanceiroService;

@RestController
@RequestMapping("/dashboard-financeiro")
public class DashboardFinanceiroController {

    private final DashboardFinanceiroService dashboardFinanceiroService;

    public DashboardFinanceiroController(DashboardFinanceiroService dashboardFinanceiroService) {
        this.dashboardFinanceiroService = dashboardFinanceiroService;
    }

    @GetMapping("/periodo-padrao")
    public DashboardPeriodoResponseDTO buscarPeriodoPadrao() {
        return dashboardFinanceiroService.buscarPeriodoPadrao();
    }

    @GetMapping("/categorias")
    public List<DashboardCategoriaResponseDTO> buscarFaturamentoPorCategoria(
        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate dataInicial,

        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate dataFim
    ) {
        return dashboardFinanceiroService.buscarFaturamentoPorCategoria(dataInicial, dataFim);
    }

    @GetMapping("/servicos")
    public List<DashboardServicoResponseDTO> buscarFaturamentoPorServico(
        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate dataInicial,

        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate dataFim
    ) {
        return dashboardFinanceiroService.buscarFaturamentoPorServico(dataInicial, dataFim);
    }

    @GetMapping("/mensal-categorias")
    public List<DashboardMensalCategoriaResponseDTO> buscarFaturamentoMensalPorCategoria(
        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate dataInicial,

        @RequestParam
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
        LocalDate dataFim
    ) {
        return dashboardFinanceiroService.buscarFaturamentoMensalPorCategoria(
            dataInicial,
            dataFim
        );
    }
}