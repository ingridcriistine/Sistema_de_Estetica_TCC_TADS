package tcc.sistema_estetica.Exceptions;

public class EstoqueQuantidadeInsuficienteException extends RuntimeException {

    public EstoqueQuantidadeInsuficienteException(String message) {
        super(message);
    }
}