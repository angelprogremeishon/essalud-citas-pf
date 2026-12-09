package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.AtencionDAO;
import pe.essalud.citas.modelo.Atencion;

/** Implementación JPA (EntityManager + JPQL) de {@link AtencionDAO}. */
@Repository
public class AtencionDAOImpl implements AtencionDAO {

    private final EntityManager em;

    public AtencionDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public Atencion guardar(Atencion atencion) {
        em.persist(atencion);
        return atencion;
    }

    @Override
    public boolean existePorCita(int idCita) {
        return em.createQuery("select count(a) from Atencion a where a.cita.idCita = :c", Long.class)
                .setParameter("c", idCita).getSingleResult() > 0;
    }
}
