package pe.essalud.citas.dto;

import java.util.List;
import java.util.Map;

public record ReporteResumenDTO(long totalCitas, Map<String, Long> porEstado, List<EspecialidadResumen> porEspecialidad,
                                Map<String, Long> porCanal, double tasaInasistencia, double diferimientoPromedioDias,
                                long listaEsperaPendiente) {

    public record EspecialidadResumen(String especialidad, long total, long atendidas, long noAsistio) {
    }
}
