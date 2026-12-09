package pe.essalud.citas.controlador;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.SesionActual;
import pe.essalud.citas.servicio.*;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

/** Capa de controlador (REST): Cupos. */
@RestController
@RequestMapping("/api/cupos")
@Tag(name = "Cupos")
public class CupoController {

    private final CupoService servicio;

    public CupoController(CupoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping("/disponibles")
    public List<CupoDisponibleDTO> disponibles(
            @RequestParam int idEspecialidad,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return servicio.disponibles(idEspecialidad, fecha);
    }
}
