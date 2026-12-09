package pe.essalud.citas.servicio.impl;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;
import pe.essalud.citas.servicio.NotificacionService;

/** Notificaciones simuladas: se persisten como ENVIADA y se registran en el log. */
@Service
public class NotificacionServiceImpl implements NotificacionService {

    private final NotificacionDAO notificacionDAO;

    public NotificacionServiceImpl(NotificacionDAO notificacionDAO) {
        this.notificacionDAO = notificacionDAO;
    }

    private static final Logger log = LoggerFactory.getLogger(NotificacionServiceImpl.class);

    @Override
    @Transactional
    public void notificar(Cita cita, TipoNotificacion tipo, String mensaje) {
        Asegurado asegurado = cita.getAsegurado();
        Notificacion n = new Notificacion();
        n.setCita(cita);
        n.setTipo(tipo);
        n.setCanal(asegurado.getCorreo() != null ? CanalNotificacion.CORREO : CanalNotificacion.SMS);
        n.setMensaje(mensaje.length() > 300 ? mensaje.substring(0, 300) : mensaje);
        n.setFechaEnvio(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));
        n.setEstado(EstadoNotificacion.ENVIADA);
        notificacionDAO.guardar(n);
        log.info("[NOTIFICACION SIMULADA] {} via {} a {}: {}", tipo, n.getCanal(), asegurado.nombreCompleto(), n.getMensaje());
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificacionDTO> listar(Integer idCita, UsuarioAutenticado usuario) {
        Integer idAsegurado = usuario.es(Rol.ASEGURADO) ? usuario.idAsegurado() : null;
        return notificacionDAO.listar(idCita, idAsegurado).stream().map(NotificacionDTO::desde).toList();
    }
}
