package pe.essalud.citas.dto;

import java.time.LocalDateTime;
import pe.essalud.citas.modelo.*;

public record AtencionDTO(Integer idAtencion, Integer idCita, String codigoCita, EstadoCita estadoCita,
                          boolean asistio, String diagnosticoCie10, String observacion, LocalDateTime fechaHora) {

    public static AtencionDTO desde(Atencion a) {
        return new AtencionDTO(a.getIdAtencion(), a.getCita().getIdCita(), a.getCita().getCodigo(),
                a.getCita().getEstado(), a.isAsistio(), a.getDiagnosticoCie10(), a.getObservacion(),
                a.getFechaHora());
    }
}
