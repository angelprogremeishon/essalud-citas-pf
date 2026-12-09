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

/** Capa de controlador (REST): Agendas. */
@RestController
@RequestMapping("/api/agendas")
@Tag(name = "Agendas")
public class AgendaController {

    private final AgendaService servicio;

    public AgendaController(AgendaService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('PROGRAMADOR','ADMIN','JEFE_SERVICIO','MEDICO')")
    public List<AgendaDTO> listar(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(required = false) Integer idMedico) {
        return servicio.listar(desde, hasta, idMedico);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PROGRAMADOR','ADMIN')")
    public ResponseEntity<AgendaDTO> crear(@Valid @RequestBody AgendaRequest solicitud) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.crear(solicitud));
    }

    @PatchMapping("/{id}/publicar")
    @PreAuthorize("hasAnyRole('PROGRAMADOR','ADMIN')")
    public AgendaDTO publicar(@PathVariable int id) {
        return servicio.publicar(id);
    }

    @PatchMapping("/{id}/cerrar")
    @PreAuthorize("hasAnyRole('PROGRAMADOR','ADMIN')")
    public AgendaDTO cerrar(@PathVariable int id) {
        return servicio.cerrar(id);
    }

    @PostMapping("/{id}/cupos-adicionales")
    @PreAuthorize("hasAnyRole('JEFE_SERVICIO','ADMIN')")
    public ResponseEntity<CupoDisponibleDTO> cupoAdicional(@PathVariable int id,
                                                           @Valid @RequestBody CupoAdicionalRequest solicitud) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.agregarCupoAdicional(id, solicitud));
    }
}
