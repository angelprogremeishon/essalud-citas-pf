package pe.essalud.citas.controlador;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.SesionActual;
import pe.essalud.citas.servicio.*;
import java.util.List;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

/** Capa de controlador (REST): Reclamos. */
@RestController
@RequestMapping("/api/reclamos")
@Tag(name = "Reclamos")
public class ReclamoController {

    private final ReclamoService servicio;
    private final SesionActual sesion;

    public ReclamoController(ReclamoService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ASEGURADO','ADMISION','ADMIN')")
    public List<ReclamoDTO> listar() {
        return servicio.listar(sesion.actual());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ASEGURADO','ADMISION','ADMIN')")
    public ResponseEntity<ReclamoDTO> crear(@Valid @RequestBody ReclamoRequest solicitud) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.crear(solicitud, sesion.actual()));
    }

    @PatchMapping("/{id}/responder")
    @PreAuthorize("hasAnyRole('ADMISION','ADMIN')")
    public ReclamoDTO responder(@PathVariable int id, @Valid @RequestBody ReclamoRespuestaRequest solicitud) {
        return servicio.responder(id, solicitud);
    }
}
