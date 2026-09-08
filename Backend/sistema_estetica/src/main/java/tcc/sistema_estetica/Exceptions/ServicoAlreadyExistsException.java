package tcc.sistema_estetica.Exceptions;

public class ServicoAlreadyExistsException extends RuntimeException {

    public ServicoAlreadyExistsException(String message) {
        super(message);
    }
}