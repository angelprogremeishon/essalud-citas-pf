package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalTime;
import pe.essalud.citas.modelo.TurnoAgenda;

public record AgendaRequest(
    @NotNull(message = "es obligatorio") LocalDate fecha,
    @NotNull(message = "es obligatorio") TurnoAgenda turno,
    @NotNull(message = "es obligatorio") LocalTime horaInicio,
    @NotNull(message = "es obligatorio") LocalTime horaFin,
    @NotNull(message = "es obligatorio") @Min(value = 5, message = "mínimo 5 minutos") @Max(value = 120, message = "máximo 120 minutos") Integer minutosPorCupo,
    @NotNull(message = "es obligatorio") Integer idMedico,
    @NotNull(message = "es obligatorio") Integer idConsultorio) {
}
