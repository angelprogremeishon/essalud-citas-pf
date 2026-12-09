package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;

public record ReclamoRequest(
    String numeroDocumento,
    @NotBlank(message = "es obligatorio") @Size(max = 500, message = "máximo 500 caracteres") String descripcion,
    Integer idCita) {
}
