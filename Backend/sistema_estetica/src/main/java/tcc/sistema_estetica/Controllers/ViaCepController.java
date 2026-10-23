
package tcc.sistema_estetica.Controllers;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import tcc.sistema_estetica.DTOs.ViaCepResponseDTO;
import tcc.sistema_estetica.Services.ViaCepService;

@RestController
@RequestMapping("/cep")
public class ViaCepController {

    private final ViaCepService viaCepService;

    public ViaCepController(ViaCepService viaCepService) {
        this.viaCepService = viaCepService;
    }

    @GetMapping("/{cep}")
    public ViaCepResponseDTO buscarPorCep(@PathVariable String cep) {
        return viaCepService.buscarPorCep(cep);
    }
}
