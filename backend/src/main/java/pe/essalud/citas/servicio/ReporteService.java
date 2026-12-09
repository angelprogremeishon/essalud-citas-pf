package pe.essalud.citas.servicio;

import java.time.LocalDate;
import pe.essalud.citas.dto.*;

/** Capa de servicio: reportes (CUS-14). */
public interface ReporteService {

    ReporteResumenDTO resumen(LocalDate desde, LocalDate hasta);
}
