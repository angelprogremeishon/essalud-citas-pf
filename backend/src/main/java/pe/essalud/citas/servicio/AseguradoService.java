package pe.essalud.citas.servicio;

import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;

/** Capa de servicio: acreditación de asegurados (CUS-04). */
public interface AseguradoService {

    AcreditacionDTO consultarAcreditacion(String numeroDocumento, UsuarioAutenticado usuario);
}
