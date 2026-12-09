package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.CentroDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.CentroAsistencial;

/** Implementación JPA (EntityManager + JPQL) de {@link CentroDAO}. */
@Repository
public class CentroDAOImpl implements CentroDAO {

    private final EntityManager em;

    public CentroDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public List<CentroAsistencial> listar() {
        return em.createQuery("select c from CentroAsistencial c order by c.nombre", CentroAsistencial.class).getResultList();
    }

    @Override
    public Optional<CentroAsistencial> buscarPorId(int idCentro) {
        return Optional.ofNullable(em.find(CentroAsistencial.class, idCentro));
    }
}
