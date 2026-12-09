package pe.essalud.citas.dao;

import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.CentroAsistencial;

/** Capa DAO: acceso a datos de centros asistenciales. */
public interface CentroDAO {

    List<CentroAsistencial> listar();

    Optional<CentroAsistencial> buscarPorId(int idCentro);
}
