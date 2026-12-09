package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.ListaEsperaDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.EstadoListaEspera;
import pe.essalud.citas.modelo.ListaEspera;

/** Implementación JPA (EntityManager + JPQL) de {@link ListaEsperaDAO}. */
@Repository
public class ListaEsperaDAOImpl implements ListaEsperaDAO {

    private final EntityManager em;

    public ListaEsperaDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public List<ListaEspera> listar(EstadoListaEspera estado, Integer idEspecialidad, Integer idAsegurado) {
        return new ConsultaJpql("select l from ListaEspera l join fetch l.asegurado a join fetch l.especialidad e")
                .y("l.estado = :estado", "estado", estado)
                .y("e.idEspecialidad = :idEsp", "idEsp", idEspecialidad)
                .y("a.idAsegurado = :idAseg", "idAseg", idAsegurado)
                .orden("l.prioridad desc, l.fechaSolicitud").crear(em, ListaEspera.class).getResultList();
    }

    @Override
    public Optional<ListaEspera> buscarPorId(int idSolicitud) {
        return Optional.ofNullable(em.find(ListaEspera.class, idSolicitud));
    }

    @Override
    public ListaEspera guardar(ListaEspera e) {
        if (e.getIdSolicitud() == null) {
            em.persist(e);
            return e;
        }
        return em.merge(e);
    }

    @Override
    public boolean existePendiente(int idAsegurado, int idEspecialidad) {
        return em.createQuery("select count(l) from ListaEspera l where l.asegurado.idAsegurado = :a and l.especialidad.idEspecialidad = :e and l.estado = :p", Long.class)
                .setParameter("a", idAsegurado).setParameter("e", idEspecialidad)
                .setParameter("p", EstadoListaEspera.PENDIENTE).getSingleResult() > 0;
    }

    @Override
    public List<ListaEspera> pendientesPorEspecialidad(int idEspecialidad) {
        return listar(EstadoListaEspera.PENDIENTE, idEspecialidad, null);
    }

    @Override
    public long contarPendientes() {
        return em.createQuery("select count(l) from ListaEspera l where l.estado = :p", Long.class)
                .setParameter("p", EstadoListaEspera.PENDIENTE).getSingleResult();
    }
}
