
package tcc.sistema_estetica.Services;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import tcc.sistema_estetica.DTOs.ViaCepResponseDTO;

@Service
public class ViaCepService {

    private final RestClient restClient;

    public ViaCepService() {
        this.restClient = RestClient.create("https://viacep.com.br");
    }

    public ViaCepResponseDTO buscarPorCep(String cep) {

        if (cep == null || cep.isBlank()) {
            throw new IllegalArgumentException("CEP é obrigatório.");
        }

        String cepLimpo = cep.replaceAll("\\D", "");

        if (cepLimpo.length() != 8) {
            throw new IllegalArgumentException(
                    "O CEP deve conter 8 números."
            );
        }

        ViaCepResponseDTO resposta;

        try {
            resposta = restClient.get()
                    .uri("/ws/{cep}/json/", cepLimpo)
                    .retrieve()
                    .body(ViaCepResponseDTO.class);

        } catch (RestClientException e) {
            throw new IllegalStateException(
                    "Não foi possível consultar o ViaCEP."
            );
        }

        if (resposta == null || resposta.isErro()) {
            throw new IllegalArgumentException("CEP não encontrado.");
        }

        return resposta;
    }
}
