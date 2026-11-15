package tcc.sistema_estetica.Controllers;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import tcc.sistema_estetica.DTOs.Response.DashboardCategoriaResponseDTO;
import tcc.sistema_estetica.DTOs.Response.DashboardServicoResponseDTO;
import tcc.sistema_estetica.Services.DashboardFinanceiroService;

@RestController
@RequestMapping("/dashboard-financeiro")
public class DashboardFinanceiroController {

    private final DashboardFinanceiroService faturamentoService;

    public DashboardFinanceiroController(DashboardFinanceiroService faturamentoService) {
        this.faturamentoService = faturamentoService;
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
        return faturamentoService.buscarFaturamentoPorCategoria(dataInicial, dataFim);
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
        return faturamentoService.buscarFaturamentoPorServico(dataInicial, dataFim);
    }
}