package pe.essalud.citas.servicio;

import java.util.List;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.modelo.Cita;
import pe.essalud.citas.modelo.TipoNotificacion;
import pe.essalud.citas.seguridad.UsuarioAutenticado;

/** Capa de servicio: notificaciones (CUS-11). */
public interface NotificacionService {

    /** Notificación simulada: se persiste como ENVIADA y se registra en el log. */
    void notificar(Cita cita, TipoNotificacion tipo, String mensaje);

    List<NotificacionDTO> listar(Integer idCita, UsuarioAutenticado usuario);
}
