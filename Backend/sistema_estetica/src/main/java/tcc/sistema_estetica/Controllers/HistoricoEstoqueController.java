package tcc.sistema_estetica.Controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import tcc.sistema_estetica.DTOs.Response.HistoricoEstoqueResponseDTO;
import tcc.sistema_estetica.Services.HistoricoEstoqueService;

@RestController
@RequestMapping("/historico/estoque")
public class HistoricoEstoqueController {

    private final HistoricoEstoqueService historicoEstoqueService;

    public HistoricoEstoqueController(
        HistoricoEstoqueService historicoEstoqueService
    ) {
        this.historicoEstoqueService = historicoEstoqueService;
    }

    @GetMapping
    public ResponseEntity<List<HistoricoEstoqueResponseDTO>> listar() {
        return ResponseEntity.ok(
            historicoEstoqueService.listarHistorico()
        );
    }
}