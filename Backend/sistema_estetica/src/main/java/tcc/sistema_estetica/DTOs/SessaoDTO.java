package tcc.sistema_estetica.DTOs;

import java.time.LocalDate;
import java.time.LocalTime;

public class SessaoDTO {

    private LocalDate data;
    private LocalTime horaInicio;
    private LocalTime horaFim;

    public SessaoDTO() {
    }

    public LocalDate getData() {
        return data;
    }

    public void setData(LocalDate data) {
        this.data = data;
    }

    public LocalTime getHoraInicio() {
        return horaInicio;
    }

    public void setHoraInicio(LocalTime horaInicio) {
        this.horaInicio = horaInicio;
    }

    public LocalTime getHoraFim() {
        return horaFim;
    }

    public void setHoraFim(LocalTime horaFim) {
        this.horaFim = horaFim;
    }
}