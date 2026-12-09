package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;

public record AnularRequest(
    @NotBlank(message = "es obligatorio") @Size(max = 255, message = "máximo 255 caracteres") String motivo) {
}
