package pe.essalud.citas.dao;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.Cupo;

/** Capa DAO: acceso a datos de cupos. */
public interface CupoDAO {

    Optional<Cupo> buscarPorId(int idCupo);

    /** Obtiene el cupo con bloqueo pesimista de escritura para evitar doble reserva concurrente. */
    Optional<Cupo> buscarPorIdBloqueando(int idCupo);

    Cupo guardar(Cupo cupo);

    /** Cupos LIBRES de agendas PUBLICADAS de la especialidad, entre las fechas indicadas y posteriores a {@code ahora}. */
    List<Cupo> disponibles(int idEspecialidad, LocalDate desde, LocalDate hasta, LocalDateTime ahora);

    long contarPorAgenda(int idAgenda);

    long contarLibresPorAgenda(int idAgenda);
}
