package pe.essalud.citas.controlador;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.seguridad.SesionActual;
import pe.essalud.citas.servicio.*;
import java.util.List;
import pe.essalud.citas.modelo.EstadoListaEspera;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

/** Capa de controlador (REST): Lista de espera. */
@RestController
@RequestMapping("/api/lista-espera")
@Tag(name = "Lista de espera")
public class ListaEsperaController {

    private final ListaEsperaService servicio;
    private final SesionActual sesion;

    public ListaEsperaController(ListaEsperaService servicio, SesionActual sesion) {
        this.servicio = servicio;
        this.sesion = sesion;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMISION','ADMIN','ASEGURADO')")
    public List<ListaEsperaDTO> listar(@RequestParam(required = false) EstadoListaEspera estado,
                                       @RequestParam(required = false) Integer idEspecialidad) {
        return servicio.listar(estado, idEspecialidad, sesion.actual());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMISION','ADMIN','ASEGURADO')")
    public ResponseEntity<ListaEsperaDTO> registrar(@Valid @RequestBody ListaEsperaRequest solicitud) {
        return ResponseEntity.status(HttpStatus.CREATED).body(servicio.registrar(solicitud, sesion.actual()));
    }

    @PatchMapping("/{id}/cancelar")
    @PreAuthorize("hasAnyRole('ADMISION','ADMIN','ASEGURADO')")
    public ListaEsperaDTO cancelar(@PathVariable int id) {
        return servicio.cancelar(id, sesion.actual());
    }
}
