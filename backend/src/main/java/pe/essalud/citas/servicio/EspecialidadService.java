package pe.essalud.citas.servicio;

import java.util.List;
import pe.essalud.citas.dto.*;

/** Capa de servicio: gestión de especialidades (CUS-02). */
public interface EspecialidadService {

    List<EspecialidadDTO> listar(boolean soloActivas);

    EspecialidadDTO obtener(int id);

    EspecialidadDTO crear(EspecialidadRequest solicitud);

    EspecialidadDTO actualizar(int id, EspecialidadRequest solicitud);

    void desactivar(int id);
}
