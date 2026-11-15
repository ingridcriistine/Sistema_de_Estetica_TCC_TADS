package tcc.sistema_estetica.Exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import tcc.sistema_estetica.DTOs.Response.ErrorResponseDTO;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler({
        TipoAlreadyExistsException.class,
        CategoriaAlreadyExistsException.class,
        ProdutoAlreadyExistsException.class,
        ClienteAlreadyExistsException.class,
        ServicoAlreadyExistsException.class
    })
    public ResponseEntity<ErrorResponseDTO> tratarDuplicidade(Exception exception) {

        ErrorResponseDTO resposta = new ErrorResponseDTO(
                HttpStatus.CONFLICT.value(),
                exception.getMessage()
        );

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(resposta);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorResponseDTO> tratarResponseStatus(
            ResponseStatusException exception) {

        HttpStatus status = HttpStatus.valueOf(
                exception.getStatusCode().value()
        );

        ErrorResponseDTO resposta = new ErrorResponseDTO(
                status.value(),
                exception.getReason()
        );

        return ResponseEntity
                .status(status)
                .body(resposta);
    }

    @ExceptionHandler({
        TipoNotFoundException.class,
        CategoriaNotFoundException.class,
        ProdutoNotFoundException.class,
        ClienteNotFoundException.class,
        ServicoNotFoundException.class,
        EstoqueNotFoundException.class,
        AgendamentoNotFoundException.class
    })
    public ResponseEntity<ErrorResponseDTO> tratarNaoEncontrado(Exception exception) {

        ErrorResponseDTO resposta = new ErrorResponseDTO(
                HttpStatus.NOT_FOUND.value(),
                exception.getMessage()
        );

        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(resposta);
    }

        @ExceptionHandler({
        IllegalArgumentException.class,
        EstoqueQuantidadeInsuficienteException.class
        })
        public ResponseEntity<ErrorResponseDTO> tratarRequisicaoInvalida(
                RuntimeException exception) {

        ErrorResponseDTO resposta = new ErrorResponseDTO(
                HttpStatus.BAD_REQUEST.value(),
                exception.getMessage()
        );

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(resposta);
        }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponseDTO> tratarErro(Exception exception) {

        ErrorResponseDTO resposta = new ErrorResponseDTO(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                exception.getMessage()
        );

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(resposta);
    }

    @ExceptionHandler(AgendamentoConflitoException.class)
    public ResponseEntity<ErrorResponseDTO> tratarConflitoAgendamento(
            AgendamentoConflitoException exception) {

        ErrorResponseDTO resposta = new ErrorResponseDTO(
                HttpStatus.CONFLICT.value(),
                exception.getMessage()
        );

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(resposta);
    }
}
