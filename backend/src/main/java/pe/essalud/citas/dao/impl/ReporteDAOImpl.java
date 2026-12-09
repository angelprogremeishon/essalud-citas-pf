package pe.essalud.citas.dao.impl;

import jakarta.persistence.EntityManager;
import org.springframework.stereotype.Repository;
import pe.essalud.citas.dao.ReporteDAO;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import pe.essalud.citas.modelo.EstadoCita;

/** Implementación JPA (EntityManager + JPQL) de {@link ReporteDAO}. */
@Repository
public class ReporteDAOImpl implements ReporteDAO {

    private final EntityManager em;

    public ReporteDAOImpl(EntityManager em) {
        this.em = em;
    }

    private static final String DESDE_CITAS = " from Cita c join c.cupo cu join cu.agenda a";

    @Override
    public Map<String, Long> contarPorEstado(LocalDate desde, LocalDate hasta) {
        return agrupar("c.estado", desde, hasta);
    }

    @Override
    public Map<String, Long> contarPorCanal(LocalDate desde, LocalDate hasta) {
        return agrupar("c.canal", desde, hasta);
    }

    private Map<String, Long> agrupar(String campo, LocalDate desde, LocalDate hasta) {
        List<Object[]> filas = rango(new ConsultaJpql("select " + campo + ", count(c)" + DESDE_CITAS), desde, hasta)
                .grupo(campo).orden(campo).crear(em, Object[].class).getResultList();
        Map<String, Long> resultado = new LinkedHashMap<>();
        filas.forEach(f -> resultado.put(String.valueOf(f[0]), (Long) f[1]));
        return resultado;
    }

    @Override
    public List<Object[]> resumenPorEspecialidad(LocalDate desde, LocalDate hasta) {
        ConsultaJpql q = new ConsultaJpql("""
                select e.nombre, count(c),
                       sum(case when c.estado = :atendida then 1 else 0 end),
                       sum(case when c.estado = :noAsistio then 1 else 0 end)
                from Cita c join c.cupo cu join cu.agenda a join a.medico m join m.especialidad e
                """);
        return rango(q, desde, hasta).grupo("e.nombre").orden("e.nombre").crear(em, Object[].class)
                .setParameter("atendida", EstadoCita.ATENDIDA).setParameter("noAsistio", EstadoCita.NO_ASISTIO)
                .getResultList().stream().map(f -> new Object[]{f[0], f[1], f[2], f[3]}).toList();
    }

    @Override
    public List<LocalDateTime[]> fechasDiferimiento(LocalDate desde, LocalDate hasta) {
        ConsultaJpql q = new ConsultaJpql("select c.fechaRegistro, a.fecha" + DESDE_CITAS + " where c.estado <> :anulada");
        return rango(q, desde, hasta).crear(em, Object[].class).setParameter("anulada", EstadoCita.ANULADA)
                .getResultList().stream()
                .map(f -> new LocalDateTime[]{(LocalDateTime) f[0], ((LocalDate) f[1]).atStartOfDay()}).toList();
    }

    private ConsultaJpql rango(ConsultaJpql q, LocalDate desde, LocalDate hasta) {
        return q.y("a.fecha >= :desde", "desde", desde).y("a.fecha <= :hasta", "hasta", hasta);
    }
}
