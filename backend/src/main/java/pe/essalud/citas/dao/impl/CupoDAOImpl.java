package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.CupoDAO;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Cupo;
import pe.essalud.citas.modelo.EstadoAgenda;
import pe.essalud.citas.modelo.EstadoCupo;

/** Implementación JPA (EntityManager + JPQL) de {@link CupoDAO}. */
@Repository
public class CupoDAOImpl implements CupoDAO {

    private final EntityManager em;

    public CupoDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public Optional<Cupo> buscarPorId(int idCupo) {
        return Optional.ofNullable(em.find(Cupo.class, idCupo));
    }

    @Override
    public Optional<Cupo> buscarPorIdBloqueando(int idCupo) {
        return Optional.ofNullable(em.find(Cupo.class, idCupo, LockModeType.PESSIMISTIC_WRITE));
    }

    @Override
    public Cupo guardar(Cupo e) {
        if (e.getIdCupo() == null) {
            em.persist(e);
            return e;
        }
        return em.merge(e);
    }

    @Override
    public List<Cupo> disponibles(int idEspecialidad, LocalDate desde, LocalDate hasta, LocalDateTime ahora) {
        return em.createQuery("""
                select c from Cupo c
                join fetch c.agenda a join fetch a.medico m join fetch m.especialidad
                join fetch a.consultorio co join fetch co.centro
                where c.estado = :libre and a.estado = :publicada
                  and m.especialidad.idEspecialidad = :idEsp
                  and a.fecha between :desde and :hasta
                  and (a.fecha > :hoy or c.horaInicio > :hora)
                order by a.fecha, c.horaInicio
                """, Cupo.class)
                .setParameter("libre", EstadoCupo.LIBRE).setParameter("publicada", EstadoAgenda.PUBLICADA)
                .setParameter("idEsp", idEspecialidad).setParameter("desde", desde).setParameter("hasta", hasta)
                .setParameter("hoy", ahora.toLocalDate()).setParameter("hora", ahora.toLocalTime())
                .getResultList();
    }

    @Override
    public long contarPorAgenda(int idAgenda) {
        return em.createQuery("select count(c) from Cupo c where c.agenda.idAgenda = :a", Long.class)
                .setParameter("a", idAgenda).getSingleResult();
    }

    @Override
    public long contarLibresPorAgenda(int idAgenda) {
        return em.createQuery("select count(c) from Cupo c where c.agenda.idAgenda = :a and c.estado = :libre", Long.class)
                .setParameter("a", idAgenda).setParameter("libre", EstadoCupo.LIBRE).getSingleResult();
    }
}
