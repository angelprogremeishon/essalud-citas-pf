package pe.essalud.citas.dto;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import pe.essalud.citas.modelo.Consultorio;

/** Formatos de presentación compartidos por los DTO. */
public final class Formatos {

    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    private Formatos() {
    }

    public static String hora(LocalTime hora) {
        return hora == null ? null : hora.format(HORA);
    }

    public static String consultorio(Consultorio c) {
        return "Consultorio " + c.getNumero() + " - Piso " + c.getPiso();
    }
}
