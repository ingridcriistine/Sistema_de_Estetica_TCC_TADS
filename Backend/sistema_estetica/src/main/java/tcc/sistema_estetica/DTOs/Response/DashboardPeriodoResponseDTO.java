package tcc.sistema_estetica.DTOs.Response;

import java.time.LocalDate;

public class DashboardPeriodoResponseDTO {

    private LocalDate dataInicial;
    private LocalDate dataFim;
    private LocalDate primeiraData;
    private LocalDate ultimaData;

    public DashboardPeriodoResponseDTO(
            LocalDate dataInicial,
            LocalDate dataFim,
            LocalDate primeiraData,
            LocalDate ultimaData) {
        this.dataInicial = dataInicial;
        this.dataFim = dataFim;
        this.primeiraData = primeiraData;
        this.ultimaData = ultimaData;
    }

    public LocalDate getDataInicial() {
        return dataInicial;
    }

    public LocalDate getDataFim() {
        return dataFim;
    }

    public LocalDate getPrimeiraData() {
        return primeiraData;
    }

    public LocalDate getUltimaData() {
        return ultimaData;
    }
}
