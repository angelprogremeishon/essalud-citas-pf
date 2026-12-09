package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.CitaDAO;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import pe.essalud.citas.modelo.Cita;
import pe.essalud.citas.modelo.EstadoCita;

/** Implementación JPA (EntityManager + JPQL) de {@link CitaDAO}. */
@Repository
public class CitaDAOImpl implements CitaDAO {

    private final EntityManager em;

    public CitaDAOImpl(EntityManager em) {
        this.em = em;
    }

    private static final String BASE = "select c from Cita c join fetch c.asegurado join fetch c.cupo cu join fetch cu.agenda a join fetch a.medico m join fetch m.especialidad join fetch a.consultorio co join fetch co.centro";

    @Override
    public Optional<Cita> buscarPorId(int idCita) {
        return Optional.ofNullable(em.find(Cita.class, idCita));
    }

    @Override
    public Cita guardar(Cita e) {
        if (e.getIdCita() == null) {
            em.persist(e);
            return e;
        }
        return em.merge(e);
    }

    @Override
    public List<Cita> buscar(EstadoCita estado, String numeroDocumento, LocalDate fecha, Integer idAsegurado, Integer idMedico) {
        return new ConsultaJpql(BASE)
                .y("c.estado = :estado", "estado", estado)
                .y("c.asegurado.numeroDocumento = :doc", "doc", numeroDocumento)
                .y("a.fecha = :fecha", "fecha", fecha)
                .y("c.asegurado.idAsegurado = :idAseg", "idAseg", idAsegurado)
                .y("m.idMedico = :idMedico", "idMedico", idMedico)
                .orden("a.fecha, cu.horaInicio").crear(em, Cita.class).getResultList();
    }

    @Override
    public List<Cita> pendientesDeAtencion(Integer idMedico, LocalDate fecha) {
        return new ConsultaJpql(BASE + " where c.estado in :activas and a.fecha = :fecha")
                .y("m.idMedico = :idMedico", "idMedico", idMedico)
                .orden("cu.horaInicio").crear(em, Cita.class)
                .setParameter("activas", Set.of(EstadoCita.PROGRAMADA, EstadoCita.REPROGRAMADA))
                .setParameter("fecha", fecha).getResultList();
    }

    @Override
    public boolean existeCitaActivaEnEspecialidad(int idAsegurado, int idEspecialidad) {
        return em.createQuery("""
                select count(c) from Cita c
                where c.asegurado.idAsegurado = :aseg and c.estado in :activas
                  and c.cupo.agenda.medico.especialidad.idEspecialidad = :esp
                """, Long.class)
                .setParameter("aseg", idAsegurado).setParameter("esp", idEspecialidad)
                .setParameter("activas", Set.of(EstadoCita.PROGRAMADA, EstadoCita.REPROGRAMADA))
                .getSingleResult() > 0;
    }

    @Override
    public int contarPorPrefijoCodigo(String prefijo) {
        return em.createQuery("select count(c) from Cita c where c.codigo like :p", Long.class)
                .setParameter("p", prefijo + "%").getSingleResult().intValue();
    }
}
