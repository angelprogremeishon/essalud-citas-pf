package pe.essalud.citas.servicio;

import java.time.LocalDate;
import java.util.List;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.modelo.EstadoCita;
import pe.essalud.citas.seguridad.UsuarioAutenticado;

/** Capa de servicio: casos de uso de citas (CUS-06 a CUS-09). */
public interface CitaService {

    CitaDetalleDTO registrar(CitaRequest solicitud, UsuarioAutenticado usuario);

    List<CitaDetalleDTO> listar(EstadoCita estado, String numeroDocumento, LocalDate fecha, UsuarioAutenticado usuario);

    CitaDetalleDTO obtener(int idCita, UsuarioAutenticado usuario);

    ConstanciaDTO constancia(int idCita, UsuarioAutenticado usuario);

    CitaDetalleDTO reprogramar(int idCita, ReprogramarRequest solicitud, UsuarioAutenticado usuario);

    /** Anula la cita, libera el cupo y lo ofrece a la lista de espera de la especialidad. */
    CitaDetalleDTO anular(int idCita, AnularRequest solicitud, UsuarioAutenticado usuario);
}
