package tcc.sistema_estetica.DTOs.Response;

import java.time.LocalDate;

public class ClienteResponseDTO {

    private Long idCliente;
    private String nome;
    private LocalDate dataNasc;
    private String telefone;
    private String cpf;
    private String cep;
    private String logradouro;
    private String cidade;
    private String estado;
    private String numero;
    private String email;

    public ClienteResponseDTO() {
    }

    public ClienteResponseDTO(Long idCliente, String nome, LocalDate dataNasc,
            String telefone, String cpf, String cep,
            String logradouro, String cidade,
            String estado, String numero, String email) {
        this.idCliente = idCliente;
        this.nome = nome;
        this.dataNasc = dataNasc;
        this.telefone = telefone;
        this.cpf = cpf;
        this.cep = cep;
        this.logradouro = logradouro;
        this.cidade = cidade;
        this.estado = estado;
        this.numero = numero;
        this.email = email;
    }

    public Long getIdCliente() {
        return idCliente;
    }

    public String getNome() {
        return nome;
    }

    public LocalDate getDataNasc() {
        return dataNasc;
    }

    public String getTelefone() {
        return telefone;
    }

    public String getCpf() {
        return cpf;
    }

    public String getCep() {
        return cep;
    }

    public String getLogradouro() {
        return logradouro;
    }

    public String getCidade() {
        return cidade;
    }

    public String getEstado() {
        return estado;
    }

    public String getNumero() {
        return numero;
    }

    public String getEmail() {
        return email;
    }

    public void setIdCliente(Long idCliente) {
        this.idCliente = idCliente;
    }
}
