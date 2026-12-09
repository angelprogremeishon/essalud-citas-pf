package pe.essalud.citas.servicio;

import java.util.List;
import pe.essalud.citas.dto.*;

/** Capa de servicio: catálogo de centros y consultorios. */
public interface CentroService {

    List<CentroDTO> listarCentros();

    List<ConsultorioDTO> listarConsultorios(Integer idCentro);
}
