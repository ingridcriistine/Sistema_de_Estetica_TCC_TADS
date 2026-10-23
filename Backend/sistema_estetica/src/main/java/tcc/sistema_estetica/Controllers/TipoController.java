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

import tcc.sistema_estetica.DTOs.Response.TipoResponseDTO;
import tcc.sistema_estetica.DTOs.TipoDTO;
import tcc.sistema_estetica.Services.TipoService;

@RestController
@RequestMapping("/produtos/tipos")
public class TipoController {

    private final TipoService tipoService;

    public TipoController(TipoService tipoService) {
        this.tipoService = tipoService;
    }

    @GetMapping
    public ResponseEntity<List<TipoResponseDTO>> listarTodos() {

        return ResponseEntity.ok(
            tipoService.listarTodos()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<TipoResponseDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            tipoService.buscarPorId(id)
        );
    }

    @GetMapping("/buscar")
    public ResponseEntity<TipoResponseDTO> buscarPorDescricao(
            @RequestParam String descricao) {

        return ResponseEntity.ok(
            tipoService.buscarPorDescricao(descricao)
        );
    }

    @PostMapping
    public ResponseEntity<TipoResponseDTO> cadastrar(
            @RequestBody TipoDTO dto) {

        TipoResponseDTO tipo = tipoService.cadastrar(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(tipo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TipoResponseDTO> atualizar(
            @PathVariable Long id,
            @RequestBody TipoDTO dto) {

        TipoResponseDTO tipo = tipoService.atualizar(id, dto);

        return ResponseEntity.ok(tipo);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        tipoService.excluir(id);

        return ResponseEntity.noContent().build();
    }
}