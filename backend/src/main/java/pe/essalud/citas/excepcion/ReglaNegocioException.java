package pe.essalud.citas.excepcion;

/** Capa de servicio (patrón Capas): excepción lanzada cuando se incumple una regla de negocio (mensaje en español). */
public class ReglaNegocioException extends RuntimeException {

    public ReglaNegocioException(String mensaje) {
        super(mensaje);
    }
}
