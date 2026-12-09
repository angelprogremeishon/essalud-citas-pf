package pe.essalud.citas.servicio.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.servicio.CupoService;

/** Disponibilidad de cupos libres por especialidad. */
@Service
public class CupoServiceImpl implements CupoService {

    private final CupoDAO cupoDAO;

    public CupoServiceImpl(CupoDAO cupoDAO) {
        this.cupoDAO = cupoDAO;
    }

    private static final int DIAS_VENTANA = 14;

    @Override
    @Transactional(readOnly = true)
    public List<CupoDisponibleDTO> disponibles(int idEspecialidad, LocalDate fecha) {
        LocalDate desde = fecha != null ? fecha : LocalDate.now();
        LocalDate hasta = fecha != null ? fecha : desde.plusDays(DIAS_VENTANA);
        return cupoDAO.disponibles(idEspecialidad, desde, hasta, LocalDateTime.now()).stream()
                .map(CupoDisponibleDTO::desde).toList();
    }
}
