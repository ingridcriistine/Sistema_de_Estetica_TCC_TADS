package tcc.sistema_estetica.Controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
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

import tcc.sistema_estetica.DTOs.Response.ServicoResponseDTO;
import tcc.sistema_estetica.DTOs.ServicoDTO;
import tcc.sistema_estetica.Services.ServicoService;

@RestController
@RequestMapping("/servicos")
public class ServicoController {

    private final ServicoService servicoService;

    public ServicoController(ServicoService servicoService) {
        this.servicoService = servicoService;
    }

    @GetMapping
    public ResponseEntity<List<ServicoResponseDTO>> listarTodos() {
        return ResponseEntity.ok(servicoService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServicoResponseDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(servicoService.buscarPorId(id));
    }

    @GetMapping("/buscar")
    public ResponseEntity<ServicoResponseDTO> buscarPorNome(
            @RequestParam String nome) {

        return ResponseEntity.ok(servicoService.buscarPorNome(nome));
    }

    @PostMapping
    public ResponseEntity<ServicoResponseDTO> cadastrar(
            @RequestBody ServicoDTO dto) {

        ServicoResponseDTO servico = servicoService.cadastrar(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(servico);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServicoResponseDTO> atualizar(
            @PathVariable Long id,
            @RequestBody ServicoDTO dto) {

        ServicoResponseDTO servico = servicoService.atualizar(id, dto);

        return ResponseEntity.ok(servico);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        servicoService.excluir(id);

        return ResponseEntity.noContent().build();
    }
}