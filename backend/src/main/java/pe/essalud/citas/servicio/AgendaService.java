package pe.essalud.citas.servicio;

import java.time.LocalDate;
import java.util.List;
import pe.essalud.citas.dto.*;

/** Capa de servicio: agendas médicas y cupos (CUS-03, CUS-13). */
public interface AgendaService {

    List<AgendaDTO> listar(LocalDate desde, LocalDate hasta, Integer idMedico);

    /** Crea la agenda (estado PROGRAMADA) y genera automáticamente sus cupos LIBRES. */
    AgendaDTO crear(AgendaRequest solicitud);

    AgendaDTO publicar(int idAgenda);

    AgendaDTO cerrar(int idAgenda);

    /** CUS-13: agrega un cupo adicional a una agenda publicada. */
    CupoDisponibleDTO agregarCupoAdicional(int idAgenda, CupoAdicionalRequest solicitud);
}
