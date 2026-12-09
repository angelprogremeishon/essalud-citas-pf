package pe.essalud.citas.seguridad;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import pe.essalud.citas.modelo.Rol;

/** Obtiene el usuario autenticado de la petición en curso. */
@Component
public class SesionActual {

    public UsuarioAutenticado actual() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof Jwt jwt)) {
            throw new org.springframework.security.authentication.AuthenticationCredentialsNotFoundException("No autenticado");
        }
        return new UsuarioAutenticado(entero(jwt, "uid"), jwt.getSubject(), Rol.valueOf(jwt.getClaimAsString("rol")),
                entero(jwt, "idAsegurado"), entero(jwt, "idMedico"));
    }

    private static Integer entero(Jwt jwt, String claim) {
        Object valor = jwt.getClaims().get(claim);
        return valor instanceof Number n ? n.intValue() : null;
    }
}
