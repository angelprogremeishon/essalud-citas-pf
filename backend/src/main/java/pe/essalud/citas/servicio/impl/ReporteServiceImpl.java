package pe.essalud.citas.servicio.impl;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.servicio.ReporteService;

/** Reportes de gestión: totales, tasa de inasistencia y diferimiento promedio. */
@Service
public class ReporteServiceImpl implements ReporteService {

    private final ReporteDAO reporteDAO;
    private final ListaEsperaDAO listaEsperaDAO;

    public ReporteServiceImpl(ReporteDAO reporteDAO, ListaEsperaDAO listaEsperaDAO) {
        this.reporteDAO = reporteDAO;
        this.listaEsperaDAO = listaEsperaDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public ReporteResumenDTO resumen(LocalDate desde, LocalDate hasta) {
        Map<String, Long> porEstado = reporteDAO.contarPorEstado(desde, hasta);
        Map<String, Long> porCanal = reporteDAO.contarPorCanal(desde, hasta);
        List<ReporteResumenDTO.EspecialidadResumen> porEspecialidad = reporteDAO.resumenPorEspecialidad(desde, hasta).stream()
                .map(f -> new ReporteResumenDTO.EspecialidadResumen((String) f[0], (Long) f[1], (Long) f[2], (Long) f[3]))
                .toList();
        long total = porEstado.values().stream().mapToLong(Long::longValue).sum();
        long atendidas = porEstado.getOrDefault("ATENDIDA", 0L);
        long noAsistio = porEstado.getOrDefault("NO_ASISTIO", 0L);
        double tasa = atendidas + noAsistio == 0 ? 0 : redondear((double) noAsistio / (atendidas + noAsistio));
        double diferimiento = reporteDAO.fechasDiferimiento(desde, hasta).stream()
                .mapToLong(f -> ChronoUnit.DAYS.between(f[0].toLocalDate(), f[1].toLocalDate())).average().orElse(0);
        return new ReporteResumenDTO(total, porEstado, porEspecialidad, porCanal, tasa, redondear(diferimiento),
                listaEsperaDAO.contarPendientes());
    }

    private static double redondear(double valor) {
        return Math.round(valor * 100.0) / 100.0;
    }
}
