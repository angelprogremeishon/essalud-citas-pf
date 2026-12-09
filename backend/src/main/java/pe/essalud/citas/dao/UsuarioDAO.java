package pe.essalud.citas.dao;

import java.util.Optional;
import pe.essalud.citas.modelo.Usuario;

/** Capa DAO: acceso a datos de usuarios. */
public interface UsuarioDAO {

    Optional<Usuario> buscarPorUsername(String username);

    Optional<Usuario> buscarPorId(int idUsuario);
}
