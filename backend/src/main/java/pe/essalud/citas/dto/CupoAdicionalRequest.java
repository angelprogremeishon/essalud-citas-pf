package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;
import java.time.LocalTime;

public record CupoAdicionalRequest(
    @NotNull(message = "es obligatorio") LocalTime horaInicio,
    @NotNull(message = "es obligatorio") LocalTime horaFin) {
}
