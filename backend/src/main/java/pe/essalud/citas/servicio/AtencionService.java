package pe.essalud.citas.servicio;

import java.time.LocalDate;
import java.util.List;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;

/** Capa de servicio: atención médica (CUS-12). */
public interface AtencionService {

    List<CitaDetalleDTO> pendientes(LocalDate fecha, UsuarioAutenticado usuario);

    AtencionDTO registrar(AtencionRequest solicitud, UsuarioAutenticado usuario);
}
