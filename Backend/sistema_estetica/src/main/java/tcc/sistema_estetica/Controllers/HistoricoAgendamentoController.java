package tcc.sistema_estetica.Controllers;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import tcc.sistema_estetica.DTOs.Response.HistoricoAgendamentoResponseDTO;
import tcc.sistema_estetica.Services.HistoricoAgendamentoService;

@RestController
@RequestMapping("/historico/agendamentos")
public class HistoricoAgendamentoController {

    private final HistoricoAgendamentoService historicoService;

    public HistoricoAgendamentoController(HistoricoAgendamentoService historicoService) {
        this.historicoService = historicoService;
    }

    @GetMapping
    public List<HistoricoAgendamentoResponseDTO> listarHistorico() {
        return historicoService.listarHistorico();
    }
}