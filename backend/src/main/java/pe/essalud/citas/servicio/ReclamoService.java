package pe.essalud.citas.servicio;

import java.util.List;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;

/** Capa de servicio: reclamos (CUS-15). */
public interface ReclamoService {

    List<ReclamoDTO> listar(UsuarioAutenticado usuario);

    ReclamoDTO crear(ReclamoRequest solicitud, UsuarioAutenticado usuario);

    ReclamoDTO responder(int idReclamo, ReclamoRespuestaRequest solicitud);
}
