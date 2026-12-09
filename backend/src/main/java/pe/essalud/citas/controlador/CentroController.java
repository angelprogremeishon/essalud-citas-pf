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

/** Capa de controlador (REST): Centros y consultorios. */
@RestController
@RequestMapping("/api")
@Tag(name = "Centros y consultorios")
public class CentroController {

    private final CentroService servicio;

    public CentroController(CentroService servicio) {
        this.servicio = servicio;
    }

    @GetMapping("/centros")
    public List<CentroDTO> centros() {
        return servicio.listarCentros();
    }

    @GetMapping("/consultorios")
    public List<ConsultorioDTO> consultorios(@RequestParam(required = false) Integer idCentro) {
        return servicio.listarConsultorios(idCentro);
    }
}
