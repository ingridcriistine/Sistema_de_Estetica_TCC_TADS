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

import tcc.sistema_estetica.DTOs.ProdutoDTO;
import tcc.sistema_estetica.DTOs.Response.ProdutoResponseDTO;
import tcc.sistema_estetica.Services.ProdutoService;

@RestController
@RequestMapping("/produtos")
public class ProdutoController {

    private final ProdutoService produtoService;

    public ProdutoController(ProdutoService produtoService) {
        this.produtoService = produtoService;
    }

    @GetMapping
    public ResponseEntity<List<ProdutoResponseDTO>> listarTodos() {

        return ResponseEntity.ok(
            produtoService.listarTodos()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProdutoResponseDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
            produtoService.buscarPorId(id)
        );
    }

    @GetMapping("/buscar")
    public ResponseEntity<ProdutoResponseDTO> buscarPorNome(
            @RequestParam String nome) {

        return ResponseEntity.ok(
            produtoService.buscarPorNome(nome)
        );
    }

    @PostMapping
    public ResponseEntity<ProdutoResponseDTO> cadastrar(
            @RequestBody ProdutoDTO dto) {

        ProdutoResponseDTO produto =
                produtoService.cadastrar(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(produto);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProdutoResponseDTO> atualizar(
            @PathVariable Long id,
            @RequestBody ProdutoDTO dto) {

        ProdutoResponseDTO produto =
                produtoService.atualizar(id, dto);

        return ResponseEntity.ok(produto);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        produtoService.excluir(id);

        return ResponseEntity.noContent().build();
    }
}