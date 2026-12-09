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

/** Capa de controlador (REST): Atención médica. */
@RestController
@RequestMapping("/api/atenciones")
@Tag(name = "Atención médica")
public class AtencionController {

    private final AtencionService servicio;
    private final SesionActual sesion;

    public AtencionController(AtencionService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @GetMapping("/pendientes")
    @PreAuthorize("hasAnyRole('MEDICO','ADMIN')")
    public List<CitaDetalleDTO> pendientes(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return servicio.pendientes(fecha, sesion.actual());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('MEDICO','ADMIN')")
    public ResponseEntity<AtencionDTO> registrar(@Valid @RequestBody AtencionRequest solicitud) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.registrar(solicitud, sesion.actual()));
    }
}
