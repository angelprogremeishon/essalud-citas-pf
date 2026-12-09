package pe.essalud.citas.dto;

import java.time.LocalDateTime;
import pe.essalud.citas.modelo.*;

public record NotificacionDTO(Integer idNotificacion, TipoNotificacion tipo, CanalNotificacion canal, String mensaje,
                              LocalDateTime fechaEnvio, EstadoNotificacion estado, Integer idCita,
                              String codigoCita) {

    public static NotificacionDTO desde(Notificacion n) {
        return new NotificacionDTO(n.getIdNotificacion(), n.getTipo(), n.getCanal(), n.getMensaje(),
                n.getFechaEnvio(), n.getEstado(), n.getCita().getIdCita(), n.getCita().getCodigo());
    }
}
