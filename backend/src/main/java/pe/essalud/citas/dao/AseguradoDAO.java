package pe.essalud.citas.dao;

import java.util.Optional;
import pe.essalud.citas.modelo.Asegurado;

/** Capa DAO: acceso a datos de asegurados. */
public interface AseguradoDAO {

    Optional<Asegurado> buscarPorId(int idAsegurado);

    Optional<Asegurado> buscarPorDocumento(String numeroDocumento);
}
