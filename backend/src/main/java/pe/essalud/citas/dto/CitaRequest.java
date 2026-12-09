package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;
import pe.essalud.citas.modelo.CanalCita;

public record CitaRequest(
    String numeroDocumento,
    @NotNull(message = "es obligatorio") Integer idCupo,
    CanalCita canal,
    @Size(max = 255, message = "máximo 255 caracteres") String observacion) {
}
