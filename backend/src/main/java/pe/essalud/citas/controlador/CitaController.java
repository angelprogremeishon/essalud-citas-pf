package pe.essalud.citas.controlador;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.SesionActual;
import pe.essalud.citas.servicio.*;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import pe.essalud.citas.modelo.EstadoCita;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

/** Capa de controlador (REST): Citas. */
@RestController
@RequestMapping("/api/citas")
@Tag(name = "Citas")
public class CitaController {

    private final CitaService servicio;
    private final SesionActual sesion;

    public CitaController(CitaService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMISION','ADMIN','ASEGURADO')")
    public ResponseEntity<CitaDetalleDTO> registrar(@Valid @RequestBody CitaRequest solicitud) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.registrar(solicitud, sesion.actual()));
    }

    @GetMapping
    public List<CitaDetalleDTO> listar(
            @RequestParam(required = false) EstadoCita estado,
            @RequestParam(required = false) String numeroDocumento,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha) {
        return servicio.listar(estado, numeroDocumento, fecha, sesion.actual());
    }

    @GetMapping("/{id}")
    public CitaDetalleDTO obtener(@PathVariable int id) {
        return servicio.obtener(id, sesion.actual());
    }

    @GetMapping("/{id}/constancia")
    public ConstanciaDTO constancia(@PathVariable int id) {
        return servicio.constancia(id, sesion.actual());
    }

    @PatchMapping("/{id}/reprogramar")
    @PreAuthorize("hasAnyRole('ADMISION','ADMIN','ASEGURADO')")
    public CitaDetalleDTO reprogramar(@PathVariable int id, @Valid @RequestBody ReprogramarRequest solicitud) {
        return servicio.reprogramar(id, solicitud, sesion.actual());
    }

    @PatchMapping("/{id}/anular")
    @PreAuthorize("hasAnyRole('ADMISION','ADMIN','ASEGURADO')")
    public CitaDetalleDTO anular(@PathVariable int id, @Valid @RequestBody AnularRequest solicitud) {
        return servicio.anular(id, solicitud, sesion.actual());
    }
}
