package pe.essalud.citas.dao;

import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.EstadoListaEspera;
import pe.essalud.citas.modelo.ListaEspera;

/** Capa DAO: acceso a datos de la lista de espera. */
public interface ListaEsperaDAO {

    List<ListaEspera> listar(EstadoListaEspera estado, Integer idEspecialidad, Integer idAsegurado);

    Optional<ListaEspera> buscarPorId(int idSolicitud);

    ListaEspera guardar(ListaEspera solicitud);

    boolean existePendiente(int idAsegurado, int idEspecialidad);

    /** Solicitudes PENDIENTE de la especialidad: prioridad descendente y fecha ascendente. */
    List<ListaEspera> pendientesPorEspecialidad(int idEspecialidad);

    long contarPendientes();
}
