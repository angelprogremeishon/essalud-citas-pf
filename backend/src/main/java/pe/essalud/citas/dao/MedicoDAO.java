package pe.essalud.citas.dao;

import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Medico;

/** Capa DAO: acceso a datos de médicos. */
public interface MedicoDAO {

    List<Medico> listarActivos(Integer idEspecialidad);

    Optional<Medico> buscarPorId(int idMedico);

    Medico guardar(Medico medico);

    boolean existePorCmp(String cmp, Integer excluirId);
}
