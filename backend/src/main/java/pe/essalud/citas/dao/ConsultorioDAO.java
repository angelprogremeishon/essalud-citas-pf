package pe.essalud.citas.dao;

import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Consultorio;

/** Capa DAO: acceso a datos de consultorios. */
public interface ConsultorioDAO {

    /** Consultorios activos; si {@code idCentro} es nulo, de todos los centros. */
    List<Consultorio> listarActivos(Integer idCentro);

    Optional<Consultorio> buscarPorId(int idConsultorio);
}
