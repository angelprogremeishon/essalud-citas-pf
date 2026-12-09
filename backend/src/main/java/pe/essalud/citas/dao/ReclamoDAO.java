package pe.essalud.citas.dao;

import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Reclamo;

/** Capa DAO: acceso a datos de reclamos. */
public interface ReclamoDAO {

    List<Reclamo> listar(Integer idAsegurado);

    Optional<Reclamo> buscarPorId(int idReclamo);

    Reclamo guardar(Reclamo reclamo);

    int contarPorPrefijoCodigo(String prefijo);
}
