package pe.essalud.citas.dto;

import jakarta.validation.constraints.*;

public record LoginRequest(
    @NotBlank(message = "es obligatorio") String username,
    @NotBlank(message = "es obligatorio") String password) {
}
