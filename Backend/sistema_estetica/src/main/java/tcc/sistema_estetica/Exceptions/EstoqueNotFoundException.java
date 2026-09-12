package tcc.sistema_estetica.Exceptions;

public class EstoqueNotFoundException extends RuntimeException {

    public EstoqueNotFoundException(String message) {
        super(message);
    }
}