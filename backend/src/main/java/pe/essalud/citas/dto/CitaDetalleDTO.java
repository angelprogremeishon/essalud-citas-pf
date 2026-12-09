package pe.essalud.citas.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import pe.essalud.citas.modelo.*;

public record CitaDetalleDTO(Integer idCita, String codigo, LocalDateTime fechaRegistro, CanalCita canal,
                             EstadoCita estado, String observacion, Integer idAsegurado, String paciente,
                             String numeroDocumento, Integer idCupo, LocalDate fecha, String horaInicio,
                             String horaFin, String medico, Integer idEspecialidad, String especialidad, String consultorio, String centro) {

    public static CitaDetalleDTO desde(Cita c) {
        Cupo cupo = c.getCupo();
        AgendaMedica a = cupo.getAgenda();
        Asegurado as = c.getAsegurado();
        return new CitaDetalleDTO(c.getIdCita(), c.getCodigo(), c.getFechaRegistro(), c.getCanal(), c.getEstado(),
                c.getObservacion(), as.getIdAsegurado(), as.nombreCompleto(), as.getNumeroDocumento(),
                cupo.getIdCupo(), a.getFecha(), Formatos.hora(cupo.getHoraInicio()), Formatos.hora(cupo.getHoraFin()),
                a.getMedico().nombreCompleto(), a.getMedico().getEspecialidad().getIdEspecialidad(),
                a.getMedico().getEspecialidad().getNombre(),
                Formatos.consultorio(a.getConsultorio()), a.getConsultorio().getCentro().getNombre());
    }
}
