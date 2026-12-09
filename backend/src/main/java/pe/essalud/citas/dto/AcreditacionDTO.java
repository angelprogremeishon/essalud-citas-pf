package pe.essalud.citas.dto;

import pe.essalud.citas.modelo.*;

public record AcreditacionDTO(Integer idAsegurado, String numeroDocumento, String nombreCompleto,
                              TipoAsegurado tipoAsegurado, EstadoAcreditacion estadoAcreditacion, boolean vigente,
                              String centro) {

    public static AcreditacionDTO desde(Asegurado a) {
        return new AcreditacionDTO(a.getIdAsegurado(), a.getNumeroDocumento(), a.nombreCompleto(),
                a.getTipoAsegurado(), a.getEstadoAcreditacion(), a.estaAcreditado(), a.getCentro().getNombre());
    }
}
