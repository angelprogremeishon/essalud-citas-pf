package pe.essalud.citas.excepcion;

import java.util.Map;

/** Datos de entrada inválidos detectados en la capa de servicio: se traduce a HTTP 400 con fieldErrors. */
public class SolicitudInvalidaException extends RuntimeException {

    private final Map<String, String> errores;

    public SolicitudInvalidaException(String campo, String mensaje) {
        super("Solicitud inválida: " + campo + " " + mensaje);
        this.errores = Map.of(campo, mensaje);
    }

    public Map<String, String> getErrores() {
        return errores;
    }
}
