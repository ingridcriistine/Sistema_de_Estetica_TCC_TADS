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

import tcc.sistema_estetica.DTOs.CategoriaDTO;
import tcc.sistema_estetica.DTOs.Response.CategoriaResponseDTO;
import tcc.sistema_estetica.Services.CategoriaService;

@RestController
@RequestMapping("/servicos/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public ResponseEntity<List<CategoriaResponseDTO>> listarTodos() {

        return ResponseEntity.ok(
            categoriaService.listarTodos()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoriaResponseDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            categoriaService.buscarPorId(id)
        );
    }

    @GetMapping("/buscar")
    public ResponseEntity<CategoriaResponseDTO> buscarPorDescricao(
            @RequestParam String descricao) {

        return ResponseEntity.ok(
            categoriaService.buscarPorDescricao(descricao)
        );
    }

    @PostMapping
    public ResponseEntity<CategoriaResponseDTO> cadastrar(
            @RequestBody CategoriaDTO dto) {

        CategoriaResponseDTO categoria =
                categoriaService.cadastrar(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(categoria);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoriaResponseDTO> atualizar(
            @PathVariable Long id,
            @RequestBody CategoriaDTO dto) {

        CategoriaResponseDTO categoria =
                categoriaService.atualizar(id, dto);

        return ResponseEntity.ok(categoria);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        categoriaService.excluir(id);

        return ResponseEntity.noContent().build();
    }
}