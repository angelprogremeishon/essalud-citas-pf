package pe.essalud.citas.controlador;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.SesionActual;
import pe.essalud.citas.servicio.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

/** Capa de controlador (REST): Asegurados. */
@RestController
@RequestMapping("/api/asegurados")
@Tag(name = "Asegurados")
public class AseguradoController {

    private final AseguradoService servicio;
    private final SesionActual sesion;

    public AseguradoController(AseguradoService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @GetMapping("/{numeroDocumento}/acreditacion")
    @PreAuthorize("hasAnyRole('ADMISION','ADMIN','ASEGURADO')")
    public AcreditacionDTO acreditacion(@PathVariable String numeroDocumento) {
        return servicio.consultarAcreditacion(numeroDocumento, sesion.actual());
    }
}
