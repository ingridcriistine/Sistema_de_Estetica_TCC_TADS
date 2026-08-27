package tcc.sistema_estetica.Exceptions;

public class CategoriaAlreadyExistsException extends RuntimeException {

    public CategoriaAlreadyExistsException(String message) {
        super(message);
    }
}