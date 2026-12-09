package pe.essalud.citas.dao;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Cita;
import pe.essalud.citas.modelo.EstadoCita;

/** Capa DAO: acceso a datos de citas. */
public interface CitaDAO {

    Optional<Cita> buscarPorId(int idCita);

    Cita guardar(Cita cita);

    /** Búsqueda con filtros opcionales (los parámetros nulos se ignoran). */
    List<Cita> buscar(EstadoCita estado, String numeroDocumento, LocalDate fecha, Integer idAsegurado, Integer idMedico);

    /** Citas PROGRAMADA/REPROGRAMADA cuya agenda es de la fecha dada y, si se indica, del médico. */
    List<Cita> pendientesDeAtencion(Integer idMedico, LocalDate fecha);

    boolean existeCitaActivaEnEspecialidad(int idAsegurado, int idEspecialidad);

    int contarPorPrefijoCodigo(String prefijo);
}
