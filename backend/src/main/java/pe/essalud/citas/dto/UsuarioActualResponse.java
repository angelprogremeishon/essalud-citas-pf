package pe.essalud.citas.dto;

public record UsuarioActualResponse(String username, String rol, Integer idAsegurado, Integer idMedico, String numeroDocumento) {
}
