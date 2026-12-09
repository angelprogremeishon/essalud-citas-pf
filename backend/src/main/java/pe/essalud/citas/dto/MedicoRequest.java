package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;

public record MedicoRequest(
    @NotBlank(message = "es obligatorio") @Size(max = 10, message = "máximo 10 caracteres") String cmp,
    @Size(max = 10, message = "máximo 10 caracteres") String rne,
    @NotBlank(message = "es obligatorio") String nombres,
    @NotBlank(message = "es obligatorio") String apellidos,
    @NotNull(message = "es obligatorio") Integer idEspecialidad,
    @NotNull(message = "es obligatorio") Integer idCentro) {
}
