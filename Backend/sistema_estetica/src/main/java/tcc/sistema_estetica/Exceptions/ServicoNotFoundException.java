package tcc.sistema_estetica.Exceptions;

public class ServicoNotFoundException extends RuntimeException {

    public ServicoNotFoundException(String message) {
        super(message);
    }
}