package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.AgendaDAO;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.AgendaMedica;
import pe.essalud.citas.modelo.TurnoAgenda;

/** Implementación JPA (EntityManager + JPQL) de {@link AgendaDAO}. */
@Repository
public class AgendaDAOImpl implements AgendaDAO {

    private final EntityManager em;

    public AgendaDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public List<AgendaMedica> listar(LocalDate desde, LocalDate hasta, Integer idMedico) {
        return new ConsultaJpql("select a from AgendaMedica a join fetch a.medico m join fetch m.especialidad join fetch a.consultorio")
                .y("a.fecha >= :desde", "desde", desde)
                .y("a.fecha <= :hasta", "hasta", hasta)
                .y("m.idMedico = :idMedico", "idMedico", idMedico)
                .orden("a.fecha, a.turno, a.horaInicio").crear(em, AgendaMedica.class).getResultList();
    }

    @Override
    public Optional<AgendaMedica> buscarPorId(int idAgenda) {
        return Optional.ofNullable(em.find(AgendaMedica.class, idAgenda));
    }

    @Override
    public AgendaMedica guardar(AgendaMedica e) {
        if (e.getIdAgenda() == null) {
            em.persist(e);
            return e;
        }
        return em.merge(e);
    }

    @Override
    public boolean existeAgenda(int idMedico, LocalDate fecha, TurnoAgenda turno) {
        return em.createQuery("select count(a) from AgendaMedica a where a.medico.idMedico = :m and a.fecha = :f and a.turno = :t", Long.class)
                .setParameter("m", idMedico).setParameter("f", fecha).setParameter("t", turno)
                .getSingleResult() > 0;
    }
}
