package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.EspecialidadDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Especialidad;

/** Implementación JPA (EntityManager + JPQL) de {@link EspecialidadDAO}. */
@Repository
public class EspecialidadDAOImpl implements EspecialidadDAO {

    private final EntityManager em;

    public EspecialidadDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public List<Especialidad> listar(boolean soloActivas) {
        return new ConsultaJpql("select e from Especialidad e")
                .y("e.activo = true", soloActivas)
                .orden("e.nombre").crear(em, Especialidad.class).getResultList();
    }

    @Override
    public Optional<Especialidad> buscarPorId(int idEspecialidad) {
        return Optional.ofNullable(em.find(Especialidad.class, idEspecialidad));
    }

    @Override
    public Especialidad guardar(Especialidad e) {
        if (e.getIdEspecialidad() == null) {
            em.persist(e);
            return e;
        }
        return em.merge(e);
    }

    @Override
    public boolean existePorNombre(String nombre, Integer excluirId) {
        return new ConsultaJpql("select count(e) from Especialidad e where lower(e.nombre) = :nombre")
                .y("e.idEspecialidad <> :excluir", "excluir", excluirId)
                .crear(em, Long.class).setParameter("nombre", nombre.toLowerCase()).getSingleResult() > 0;
    }
}
