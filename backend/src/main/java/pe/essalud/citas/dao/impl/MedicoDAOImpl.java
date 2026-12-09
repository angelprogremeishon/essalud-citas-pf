package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.MedicoDAO;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Medico;

/** Implementación JPA (EntityManager + JPQL) de {@link MedicoDAO}. */
@Repository
public class MedicoDAOImpl implements MedicoDAO {

    private final EntityManager em;

    public MedicoDAOImpl(EntityManager em) {
        this.em = em;
    }

    @Override
    public List<Medico> listarActivos(Integer idEspecialidad) {
        return new ConsultaJpql("select m from Medico m join fetch m.especialidad join fetch m.centro where m.activo = true")
                .y("m.especialidad.idEspecialidad = :idEsp", "idEsp", idEspecialidad)
                .orden("m.apellidos, m.nombres").crear(em, Medico.class).getResultList();
    }

    @Override
    public Optional<Medico> buscarPorId(int idMedico) {
        return Optional.ofNullable(em.find(Medico.class, idMedico));
    }

    @Override
    public Medico guardar(Medico e) {
        if (e.getIdMedico() == null) {
            em.persist(e);
            return e;
        }
        return em.merge(e);
    }

    @Override
    public boolean existePorCmp(String cmp, Integer excluirId) {
        return new ConsultaJpql("select count(m) from Medico m where m.cmp = :cmp")
                .y("m.idMedico <> :excluir", "excluir", excluirId)
                .crear(em, Long.class).setParameter("cmp", cmp).getSingleResult() > 0;
    }
}
