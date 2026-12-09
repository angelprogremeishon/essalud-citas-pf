package pe.essalud.citas.servicio;

import java.time.LocalDate;
import java.util.List;
import pe.essalud.citas.dto.*;

/** Capa de servicio: disponibilidad de cupos (CUS-05). */
public interface CupoService {

    List<CupoDisponibleDTO> disponibles(int idEspecialidad, LocalDate fecha);
}
