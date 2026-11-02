package tcc.sistema_estetica.Controllers;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import tcc.sistema_estetica.DTOs.AgendamentoDTO;
import tcc.sistema_estetica.DTOs.AgendamentoPacoteDTO;
import tcc.sistema_estetica.DTOs.Response.AgendamentoResponseDTO;
import tcc.sistema_estetica.Services.AgendamentoService;

@RestController
@RequestMapping("/agendamentos")
public class AgendamentoController {

    private final AgendamentoService agendamentoService;

    public AgendamentoController(
            AgendamentoService agendamentoService) {

        this.agendamentoService = agendamentoService;
    }

    // LISTAR TODOS OS AGENDAMENTOS
    @GetMapping
    public List<AgendamentoResponseDTO> listarTodos() {

        return agendamentoService.listarTodos();
    }

    // BUSCAR POR ID
    @GetMapping("/{id}")
    public AgendamentoResponseDTO buscarPorId(
            @PathVariable Long id) {

        return agendamentoService.buscarPorId(id);
    }

    // BUSCAR POR CLIENTE
    @GetMapping("/cliente/{idCliente}")
    public List<AgendamentoResponseDTO> buscarPorCliente(
            @PathVariable Long idCliente) {

        return agendamentoService.buscarPorCliente(idCliente);
    }

    // BUSCAR POR SERVIÇO
    @GetMapping("/servico/{idServico}")
    public List<AgendamentoResponseDTO> buscarPorServico(
            @PathVariable Long idServico) {

        return agendamentoService.buscarPorServico(idServico);
    }

    // BUSCAR POR DATA
    @GetMapping("/data")
    public List<AgendamentoResponseDTO> buscarPorData(
            @RequestParam LocalDate data) {

        return agendamentoService.buscarPorData(data);
    }

    // BUSCAR POR PERÍODO
    @GetMapping("/periodo")
    public List<AgendamentoResponseDTO> buscarPorPeriodo(
            @RequestParam LocalDate dataInicio,
            @RequestParam LocalDate dataFim) {

        return agendamentoService.buscarPorPeriodo(
                dataInicio,
                dataFim);
    }

    // CADASTRAR AGENDAMENTO ÚNICO
    @PostMapping
    public AgendamentoResponseDTO cadastrar(
            @RequestBody AgendamentoDTO dto) {

        return agendamentoService.cadastrar(dto);
    }

    // CADASTRAR PACOTE DE SESSÕES
    @PostMapping("/pacote")
    public List<AgendamentoResponseDTO> cadastrarPacote(
            @RequestBody AgendamentoPacoteDTO dto) {

        return agendamentoService.cadastrarPacote(dto);
    }

    // ATUALIZAR
    @PutMapping("/{id}")
    public AgendamentoResponseDTO atualizar(
            @PathVariable Long id,
            @RequestBody AgendamentoDTO dto) {

        return agendamentoService.atualizar(id, dto);
    }

    // EXCLUIR
    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Long id) {

        agendamentoService.excluir(id);
    }

    @DeleteMapping("/pacote/{idPacote}")
    public void excluirPacote(@PathVariable Long idPacote) {
        agendamentoService.excluirPacote(idPacote);
    }

    @GetMapping("/pacote/{idPacote}")
    public ResponseEntity<List<AgendamentoResponseDTO>> buscarPorPacote(
            @PathVariable Long idPacote) {

        List<AgendamentoResponseDTO> sessoes
                = agendamentoService.buscarPorPacote(idPacote);

        return ResponseEntity.ok(sessoes);
    }
}
