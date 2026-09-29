package tcc.sistema_estetica.Controllers;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import tcc.sistema_estetica.DTOs.Response.FaturamentoPorMesCategoriaResponseDTO;
import tcc.sistema_estetica.DTOs.Response.FaturamentoPorServicoResponseDTO;
import tcc.sistema_estetica.Services.FinanceiroService;

@RestController
@RequestMapping("/financeiro")
public class FinanceiroController {

    private final FinanceiroService financeiroService;

    public FinanceiroController(FinanceiroService financeiroService) {
        this.financeiroService = financeiroService;
    }

    @GetMapping("/por-servico")
    public List<FaturamentoPorServicoResponseDTO> faturamentoPorServico(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate dataInicial,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate dataFim) {

        return financeiroService.faturamentoPorServico(
                dataInicial,
                dataFim);
    }

    @GetMapping("/por-mes-categoria")
    public List<FaturamentoPorMesCategoriaResponseDTO> faturamentoPorMesCategoria(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate dataInicial,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate dataFim) {

        return financeiroService.faturamentoPorMesCategoria(
                dataInicial,
                dataFim);
    }
}