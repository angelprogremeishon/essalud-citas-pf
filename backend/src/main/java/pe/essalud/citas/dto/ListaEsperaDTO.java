package pe.essalud.citas.dto;

import java.time.LocalDateTime;
import pe.essalud.citas.modelo.*;

public record ListaEsperaDTO(Integer idSolicitud, LocalDateTime fechaSolicitud, Integer prioridad,
                             EstadoListaEspera estado, Integer idAsegurado, String paciente, String numeroDocumento,
                             Integer idEspecialidad, String especialidad, Integer idCita) {

    public static ListaEsperaDTO desde(ListaEspera l) {
        Asegurado a = l.getAsegurado();
        return new ListaEsperaDTO(l.getIdSolicitud(), l.getFechaSolicitud(), l.getPrioridad(), l.getEstado(),
                a.getIdAsegurado(), a.nombreCompleto(), a.getNumeroDocumento(),
                l.getEspecialidad().getIdEspecialidad(), l.getEspecialidad().getNombre(),
                l.getCita() == null ? null : l.getCita().getIdCita());
    }
}
