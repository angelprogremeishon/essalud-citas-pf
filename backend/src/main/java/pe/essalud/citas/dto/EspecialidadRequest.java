package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;

public record EspecialidadRequest(
    @NotBlank(message = "es obligatorio") @Size(max = 80, message = "máximo 80 caracteres") String nombre,
    @Size(max = 200, message = "máximo 200 caracteres") String descripcion,
    Boolean activo) {
}
