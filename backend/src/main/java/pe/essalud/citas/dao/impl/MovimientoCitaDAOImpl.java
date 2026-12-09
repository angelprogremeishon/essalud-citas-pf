package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.MovimientoCitaDAO;
import pe.essalud.citas.modelo.MovimientoCita;

/** Implementación JPA (EntityManager + JPQL) de {@link MovimientoCitaDAO}. */
@Repository
public class MovimientoCitaDAOImpl implements MovimientoCitaDAO {

    private final EntityManager em;

    public MovimientoCitaDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public MovimientoCita guardar(MovimientoCita movimiento) {
        em.persist(movimiento);
        return movimiento;
    }
}
