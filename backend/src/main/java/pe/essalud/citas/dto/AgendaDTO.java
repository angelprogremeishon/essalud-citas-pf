package pe.essalud.citas.dto;

import java.time.LocalDate;
import pe.essalud.citas.modelo.*;

public record AgendaDTO(Integer idAgenda, LocalDate fecha, TurnoAgenda turno, String horaInicio, String horaFin,
                        Integer minutosPorCupo, EstadoAgenda estado, Integer idMedico, String medico,
                        String especialidad, Integer idConsultorio, String consultorio, long cuposTotales,
                        long cuposLibres) {

    public static AgendaDTO desde(AgendaMedica a, long totales, long libres) {
        return new AgendaDTO(a.getIdAgenda(), a.getFecha(), a.getTurno(), Formatos.hora(a.getHoraInicio()),
                Formatos.hora(a.getHoraFin()), a.getMinutosPorCupo(), a.getEstado(), a.getMedico().getIdMedico(),
                a.getMedico().nombreCompleto(), a.getMedico().getEspecialidad().getNombre(),
                a.getConsultorio().getIdConsultorio(), Formatos.consultorio(a.getConsultorio()), totales, libres);
    }
}
