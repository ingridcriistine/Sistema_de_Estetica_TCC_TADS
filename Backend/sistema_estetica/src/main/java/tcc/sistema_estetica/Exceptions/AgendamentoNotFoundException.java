package tcc.sistema_estetica.Exceptions;

public class AgendamentoNotFoundException extends RuntimeException {

    public AgendamentoNotFoundException(String mensagem) {
        super(mensagem);
    }
}