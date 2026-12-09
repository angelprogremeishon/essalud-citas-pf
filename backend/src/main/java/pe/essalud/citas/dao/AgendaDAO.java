package pe.essalud.citas.dao;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import pe.essalud.citas.modelo.AgendaMedica;
import pe.essalud.citas.modelo.TurnoAgenda;

/** Capa DAO: acceso a datos de agendas médicas. */
public interface AgendaDAO {

    List<AgendaMedica> listar(LocalDate desde, LocalDate hasta, Integer idMedico);

    Optional<AgendaMedica> buscarPorId(int idAgenda);

    AgendaMedica guardar(AgendaMedica agenda);

    boolean existeAgenda(int idMedico, LocalDate fecha, TurnoAgenda turno);
}
