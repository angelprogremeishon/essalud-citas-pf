package pe.essalud.citas.dto;

import java.time.LocalDateTime;
import pe.essalud.citas.modelo.*;

public record ReclamoDTO(Integer idReclamo, String codigo, LocalDateTime fechaRegistro, String descripcion,
                         EstadoReclamo estado, String respuesta, Integer idAsegurado, String paciente,
                         String numeroDocumento, Integer idCita, String codigoCita) {

    public static ReclamoDTO desde(Reclamo r) {
        Asegurado a = r.getAsegurado();
        return new ReclamoDTO(r.getIdReclamo(), r.getCodigo(), r.getFechaRegistro(), r.getDescripcion(), r.getEstado(),
                r.getRespuesta(), a.getIdAsegurado(), a.nombreCompleto(), a.getNumeroDocumento(),
                r.getCita() == null ? null : r.getCita().getIdCita(),
                r.getCita() == null ? null : r.getCita().getCodigo());
    }
}
