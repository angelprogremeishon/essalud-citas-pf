package pe.essalud.citas.dao;

import java.util.List;
import pe.essalud.citas.modelo.Notificacion;

/** Capa DAO: acceso a datos de notificaciones. */
public interface NotificacionDAO {

    Notificacion guardar(Notificacion notificacion);

    List<Notificacion> listar(Integer idCita, Integer idAsegurado);
}
