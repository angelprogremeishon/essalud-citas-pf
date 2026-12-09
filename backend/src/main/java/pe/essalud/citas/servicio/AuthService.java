package pe.essalud.citas.servicio;

import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;

/** Capa de servicio: autenticación (CUS-01). */
public interface AuthService {

    LoginResponse login(LoginRequest solicitud);

    UsuarioActualResponse actual(UsuarioAutenticado usuario);
}
