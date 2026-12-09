package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.UsuarioDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Usuario;

/** Implementación JPA (EntityManager + JPQL) de {@link UsuarioDAO}. */
@Repository
public class UsuarioDAOImpl implements UsuarioDAO {

    private final EntityManager em;

    public UsuarioDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public Optional<Usuario> buscarPorUsername(String username) {
        return em.createQuery("select u from Usuario u where u.username = :u", Usuario.class)
                .setParameter("u", username).getResultStream().findFirst();
    }

    @Override
    public Optional<Usuario> buscarPorId(int idUsuario) {
        return Optional.ofNullable(em.find(Usuario.class, idUsuario));
    }
}
