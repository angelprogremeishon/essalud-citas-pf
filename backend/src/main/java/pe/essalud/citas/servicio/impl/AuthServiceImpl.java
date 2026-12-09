package pe.essalud.citas.servicio.impl;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.seguridad.JwtEmisor;
import pe.essalud.citas.seguridad.UsuarioAutenticado;
import pe.essalud.citas.servicio.AuthService;

/** Autenticación: valida credenciales (BCrypt) y emite el JWT. */
@Service
public class AuthServiceImpl implements AuthService {

    private final UsuarioDAO usuarioDAO;
    private final PasswordEncoder passwordEncoder;
    private final JwtEmisor jwtEmisor;
    private final AseguradoDAO aseguradoDAO;

    public AuthServiceImpl(UsuarioDAO usuarioDAO, PasswordEncoder passwordEncoder, JwtEmisor jwtEmisor, AseguradoDAO aseguradoDAO) {
        this.usuarioDAO = usuarioDAO;
        this.passwordEncoder = passwordEncoder;
        this.jwtEmisor = jwtEmisor;
        this.aseguradoDAO = aseguradoDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest solicitud) {
        Usuario usuario = usuarioDAO.buscarPorUsername(solicitud.username())
                .filter(Usuario::isActivo)
                .filter(u -> passwordEncoder.matches(solicitud.password(), u.getPasswordHash()))
                .orElseThrow(() -> new BadCredentialsException("Usuario o contraseña incorrectos"));
        JwtEmisor.TokenEmitido emitido = jwtEmisor.emitir(usuario);
        Integer idAsegurado = usuario.getAsegurado() == null ? null : usuario.getAsegurado().getIdAsegurado();
        Integer idMedico = usuario.getMedico() == null ? null : usuario.getMedico().getIdMedico();
        return new LoginResponse(emitido.token(), usuario.getUsername(), usuario.getRol().name(), idAsegurado, idMedico,
                usuario.getAsegurado() == null ? null : usuario.getAsegurado().getNumeroDocumento(), emitido.expiraEn());
    }

    @Override
    @Transactional(readOnly = true)
    public UsuarioActualResponse actual(UsuarioAutenticado usuario) {
        String documento = usuario.idAsegurado() == null ? null
                : aseguradoDAO.buscarPorId(usuario.idAsegurado()).map(Asegurado::getNumeroDocumento).orElse(null);
        return new UsuarioActualResponse(usuario.username(), usuario.rol().name(), usuario.idAsegurado(), usuario.idMedico(), documento);
    }
}
