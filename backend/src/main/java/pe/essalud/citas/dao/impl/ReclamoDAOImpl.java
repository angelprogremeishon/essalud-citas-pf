package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.ReclamoDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Reclamo;

/** Implementación JPA (EntityManager + JPQL) de {@link ReclamoDAO}. */
@Repository
public class ReclamoDAOImpl implements ReclamoDAO {

    private final EntityManager em;

    public ReclamoDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public List<Reclamo> listar(Integer idAsegurado) {
        return new ConsultaJpql("select r from Reclamo r join fetch r.asegurado a")
                .y("a.idAsegurado = :idAseg", "idAseg", idAsegurado)
                .orden("r.fechaRegistro desc").crear(em, Reclamo.class).getResultList();
    }

    @Override
    public Optional<Reclamo> buscarPorId(int idReclamo) {
        return Optional.ofNullable(em.find(Reclamo.class, idReclamo));
    }

    @Override
    public Reclamo guardar(Reclamo e) {
        if (e.getIdReclamo() == null) {
            em.persist(e);
            return e;
        }
        return em.merge(e);
    }

    @Override
    public int contarPorPrefijoCodigo(String prefijo) {
        return em.createQuery("select count(r) from Reclamo r where r.codigo like :p", Long.class)
                .setParameter("p", prefijo + "%").getSingleResult().intValue();
    }
}
