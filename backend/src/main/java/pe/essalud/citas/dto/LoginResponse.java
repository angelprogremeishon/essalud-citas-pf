package pe.essalud.citas.dto;

import java.time.LocalDateTime;

public record LoginResponse(String token, String username, String rol, Integer idAsegurado, Integer idMedico, String numeroDocumento,
                            LocalDateTime expiraEn) {
}
