package pe.essalud.citas.seguridad;

import pe.essalud.citas.modelo.Rol;

/** Identidad del usuario autenticado, extraída del JWT. */
public record UsuarioAutenticado(Integer idUsuario, String username, Rol rol, Integer idAsegurado, Integer idMedico) {

    public boolean es(Rol esperado) {
        return rol == esperado;
    }
}
