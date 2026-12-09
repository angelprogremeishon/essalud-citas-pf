package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.AseguradoDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Asegurado;

/** Implementación JPA (EntityManager + JPQL) de {@link AseguradoDAO}. */
@Repository
public class AseguradoDAOImpl implements AseguradoDAO {

    private final EntityManager em;

    public AseguradoDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public Optional<Asegurado> buscarPorId(int idAsegurado) {
        return Optional.ofNullable(em.find(Asegurado.class, idAsegurado));
    }

    @Override
    public Optional<Asegurado> buscarPorDocumento(String numeroDocumento) {
        return em.createQuery("select a from Asegurado a join fetch a.centro where a.numeroDocumento = :doc", Asegurado.class)
                .setParameter("doc", numeroDocumento).getResultStream().findFirst();
    }
}
