package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;

public record ListaEsperaRequest(
    String numeroDocumento,
    @NotNull(message = "es obligatorio") Integer idEspecialidad,
    @NotNull(message = "es obligatorio") @Min(value = 1, message = "mínimo 1") @Max(value = 3, message = "máximo 3") Integer prioridad) {
}
