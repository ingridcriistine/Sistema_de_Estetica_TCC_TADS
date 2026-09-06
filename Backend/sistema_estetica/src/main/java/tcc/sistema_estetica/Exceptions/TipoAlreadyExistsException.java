package tcc.sistema_estetica.Exceptions;

public class TipoAlreadyExistsException extends RuntimeException {

    public TipoAlreadyExistsException(String message) {
        super(message);
    }
}