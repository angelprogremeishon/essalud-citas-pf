package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.ConsultorioDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Consultorio;

/** Implementación JPA (EntityManager + JPQL) de {@link ConsultorioDAO}. */
@Repository
public class ConsultorioDAOImpl implements ConsultorioDAO {

    private final EntityManager em;

    public ConsultorioDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public List<Consultorio> listarActivos(Integer idCentro) {
        return new ConsultaJpql("select c from Consultorio c where c.activo = true")
                .y("c.centro.idCentro = :idCentro", "idCentro", idCentro)
                .orden("c.numero").crear(em, Consultorio.class).getResultList();
    }

    @Override
    public Optional<Consultorio> buscarPorId(int idConsultorio) {
        return Optional.ofNullable(em.find(Consultorio.class, idConsultorio));
    }
}
