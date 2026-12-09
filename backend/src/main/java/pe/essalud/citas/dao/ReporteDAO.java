package pe.essalud.citas.dao;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/** Capa DAO: consultas agregadas para reportes. */
public interface ReporteDAO {

    Map<String, Long> contarPorEstado(LocalDate desde, LocalDate hasta);

    Map<String, Long> contarPorCanal(LocalDate desde, LocalDate hasta);

    /** Filas {especialidad, total, atendidas, noAsistio}. */
    List<Object[]> resumenPorEspecialidad(LocalDate desde, LocalDate hasta);

    /** Pares {fechaRegistro, fechaAtencion} de las citas no anuladas, para calcular el diferimiento. */
    List<LocalDateTime[]> fechasDiferimiento(LocalDate desde, LocalDate hasta);
}
