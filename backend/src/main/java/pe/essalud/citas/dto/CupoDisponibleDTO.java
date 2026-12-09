package pe.essalud.citas.dto;

import java.time.LocalDate;
import pe.essalud.citas.modelo.*;

public record CupoDisponibleDTO(Integer idCupo, LocalDate fecha, String horaInicio, String horaFin, TurnoAgenda turno,
                                String medico, String especialidad, String consultorio, String centro,
                                boolean esAdicional) {

    public static CupoDisponibleDTO desde(Cupo c) {
        AgendaMedica a = c.getAgenda();
        return new CupoDisponibleDTO(c.getIdCupo(), a.getFecha(), Formatos.hora(c.getHoraInicio()),
                Formatos.hora(c.getHoraFin()), a.getTurno(), a.getMedico().nombreCompleto(),
                a.getMedico().getEspecialidad().getNombre(), Formatos.consultorio(a.getConsultorio()),
                a.getConsultorio().getCentro().getNombre(), c.isEsAdicional());
    }
}
