package tcc.sistema_estetica.Controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import tcc.sistema_estetica.DTOs.EstoqueBaixaDTO;
import tcc.sistema_estetica.DTOs.EstoqueDTO;
import tcc.sistema_estetica.DTOs.Response.EstoqueResponseDTO;
import tcc.sistema_estetica.DTOs.Response.EstoqueResumoResponseDTO;
import tcc.sistema_estetica.Services.EstoqueService;

@RestController
@RequestMapping("/estoques")
public class EstoqueController {

    private final EstoqueService estoqueService;

    public EstoqueController(EstoqueService estoqueService) {
        this.estoqueService = estoqueService;
    }

    @GetMapping
    public ResponseEntity<List<EstoqueResponseDTO>> listarTodos() {

        return ResponseEntity.ok(
                estoqueService.listarTodos()
        );
    }
    
    @GetMapping("/resumo")
    public List<EstoqueResumoResponseDTO> listarResumo() {
        return estoqueService.listarResumo();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<EstoqueResponseDTO> buscarPorId(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                estoqueService.buscarPorId(id)
        );
    }

    @GetMapping("/produto")
    public ResponseEntity<List<EstoqueResponseDTO>> buscarPorProduto(
            @RequestParam Long idProduto) {

        return ResponseEntity.ok(
                estoqueService.buscarPorProduto(idProduto)
        );
    }

    @PostMapping
    public ResponseEntity<EstoqueResponseDTO> cadastrar(
            @RequestBody EstoqueDTO dto) {

        EstoqueResponseDTO estoque = estoqueService.cadastrar(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(estoque);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EstoqueResponseDTO> atualizar(
            @PathVariable Long id,
            @RequestBody EstoqueDTO dto) {

        EstoqueResponseDTO estoque =
                estoqueService.atualizar(id, dto);

        return ResponseEntity.ok(estoque);
    }

    @PatchMapping("/{id}/baixa")
    public ResponseEntity<EstoqueResponseDTO> darBaixa(
            @PathVariable Long id,
            @RequestBody EstoqueBaixaDTO dto) {

        EstoqueResponseDTO estoque =
                estoqueService.darBaixa(id, dto);

        return ResponseEntity.ok(estoque);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(
            @PathVariable Long id) {

        estoqueService.excluir(id);

        return ResponseEntity.noContent().build();
    }
}