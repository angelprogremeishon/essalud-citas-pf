package pe.essalud.citas.dao;

import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Especialidad;

/** Capa DAO: acceso a datos de especialidades. */
public interface EspecialidadDAO {

    List<Especialidad> listar(boolean soloActivas);

    Optional<Especialidad> buscarPorId(int idEspecialidad);

    Especialidad guardar(Especialidad especialidad);

    boolean existePorNombre(String nombre, Integer excluirId);
}
