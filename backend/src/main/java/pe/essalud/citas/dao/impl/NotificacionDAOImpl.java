package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.NotificacionDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Notificacion;

/** Implementación JPA (EntityManager + JPQL) de {@link NotificacionDAO}. */
@Repository
public class NotificacionDAOImpl implements NotificacionDAO {

    private final EntityManager em;

    public NotificacionDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public Notificacion guardar(Notificacion notificacion) {
        em.persist(notificacion);
        return notificacion;
    }

    @Override
    public List<Notificacion> listar(Integer idCita, Integer idAsegurado) {
        return new ConsultaJpql("select n from Notificacion n join fetch n.cita c")
                .y("c.idCita = :idCita", "idCita", idCita)
                .y("c.asegurado.idAsegurado = :idAseg", "idAseg", idAsegurado)
                .orden("n.idNotificacion desc").crear(em, Notificacion.class).getResultList();
    }
}
