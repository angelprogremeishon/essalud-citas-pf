package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;

public record AtencionRequest(
    @NotNull(message = "es obligatorio") Integer idCita,
    @NotNull(message = "es obligatorio") Boolean asistio,
    @Size(max = 10, message = "máximo 10 caracteres") String diagnosticoCie10,
    @Size(max = 255, message = "máximo 255 caracteres") String observacion) {
}
