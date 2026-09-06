package tcc.sistema_estetica.Exceptions;

public class ProdutoAlreadyExistsException extends RuntimeException {

    public ProdutoAlreadyExistsException(String message) {
        super(message);
    }
}