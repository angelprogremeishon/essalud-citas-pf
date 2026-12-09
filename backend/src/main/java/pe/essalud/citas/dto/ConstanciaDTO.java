package pe.essalud.citas.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import pe.essalud.citas.modelo.*;

public record ConstanciaDTO(String codigo, LocalDateTime fechaRegistro, String paciente, String numeroDocumento,
                            String especialidad, String medico, LocalDate fecha, String horaInicio,
                            String consultorio, String centro, EstadoCita estado, String indicaciones) {

    private static final String INDICACIONES =
            "Presentarse 15 minutos antes de la hora indicada con su documento de identidad. "
            + "Si no puede asistir, anule o reprograme su cita con anticipación.";

    public static ConstanciaDTO desde(CitaDetalleDTO d) {
        return new ConstanciaDTO(d.codigo(), d.fechaRegistro(), d.paciente(), d.numeroDocumento(), d.especialidad(),
                d.medico(), d.fecha(), d.horaInicio(), d.consultorio(), d.centro(), d.estado(), INDICACIONES);
    }
}
