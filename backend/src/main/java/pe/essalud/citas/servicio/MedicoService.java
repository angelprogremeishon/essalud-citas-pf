package pe.essalud.citas.servicio;

import java.util.List;
import pe.essalud.citas.dto.*;

/** Capa de servicio: gestión de médicos (CUS-02). */
public interface MedicoService {

    List<MedicoDTO> listar(Integer idEspecialidad);

    MedicoDTO obtener(int id);

    MedicoDTO crear(MedicoRequest solicitud);

    MedicoDTO actualizar(int id, MedicoRequest solicitud);

    void desactivar(int id);
}
