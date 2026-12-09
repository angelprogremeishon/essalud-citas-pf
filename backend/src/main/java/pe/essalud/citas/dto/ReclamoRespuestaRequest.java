package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;
import pe.essalud.citas.modelo.EstadoReclamo;

public record ReclamoRespuestaRequest(
    @NotBlank(message = "es obligatorio") @Size(max = 500, message = "máximo 500 caracteres") String respuesta,
    @NotNull(message = "es obligatorio") EstadoReclamo estado) {
}
