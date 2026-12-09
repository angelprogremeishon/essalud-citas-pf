package pe.essalud.citas.servicio.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.excepcion.*;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;
import pe.essalud.citas.servicio.ReclamoService;

/** Reclamos de asegurados y su respuesta. */
@Service
public class ReclamoServiceImpl implements ReclamoService {

    private final ReclamoDAO reclamoDAO;
    private final AseguradoDAO aseguradoDAO;
    private final CitaDAO citaDAO;

    public ReclamoServiceImpl(ReclamoDAO reclamoDAO, AseguradoDAO aseguradoDAO, CitaDAO citaDAO) {
        this.reclamoDAO = reclamoDAO;
        this.aseguradoDAO = aseguradoDAO;
        this.citaDAO = citaDAO;
    }

    private static final DateTimeFormatter FORMATO_CODIGO = DateTimeFormatter.ofPattern("yyMMdd");

    @Override
    @Transactional(readOnly = true)
    public List<ReclamoDTO> listar(UsuarioAutenticado usuario) {
        Integer idAsegurado = usuario.es(Rol.ASEGURADO) ? usuario.idAsegurado() : null;
        return reclamoDAO.listar(idAsegurado).stream().map(ReclamoDTO::desde).toList();
    }

    @Override
    @Transactional
    public ReclamoDTO crear(ReclamoRequest s, UsuarioAutenticado usuario) {
        Asegurado asegurado;
        if (usuario.es(Rol.ASEGURADO)) {
            asegurado = aseguradoDAO.buscarPorId(usuario.idAsegurado())
                    .orElseThrow(() -> new RecursoNoEncontradoException("El asegurado indicado no existe."));
        } else {
            if (s.numeroDocumento() == null || s.numeroDocumento().isBlank()) {
                throw new SolicitudInvalidaException("numeroDocumento", "es obligatorio");
            }
            asegurado = aseguradoDAO.buscarPorDocumento(s.numeroDocumento().trim())
                    .orElseThrow(() -> new RecursoNoEncontradoException("El asegurado indicado no existe."));
        }
        Reclamo r = new Reclamo();
        if (s.idCita() != null) {
            Cita cita = citaDAO.buscarPorId(s.idCita())
                    .orElseThrow(() -> new RecursoNoEncontradoException("La cita indicada no existe."));
            if (!cita.getAsegurado().getIdAsegurado().equals(asegurado.getIdAsegurado())) {
                throw new ReglaNegocioException("La cita indicada no pertenece al asegurado.");
            }
            r.setCita(cita);
        }
        String prefijo = "REC-" + LocalDate.now().format(FORMATO_CODIGO) + "-";
        r.setCodigo(prefijo + String.format("%04d", reclamoDAO.contarPorPrefijoCodigo(prefijo) + 1));
        r.setFechaRegistro(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));
        r.setDescripcion(s.descripcion().trim());
        r.setEstado(EstadoReclamo.REGISTRADO);
        r.setAsegurado(asegurado);
        return ReclamoDTO.desde(reclamoDAO.guardar(r));
    }

    @Override
    @Transactional
    public ReclamoDTO responder(int idReclamo, ReclamoRespuestaRequest s) {
        Reclamo r = reclamoDAO.buscarPorId(idReclamo)
                .orElseThrow(() -> new RecursoNoEncontradoException("El reclamo no existe."));
        if (s.estado() == EstadoReclamo.REGISTRADO) {
            throw new ReglaNegocioException("El estado de respuesta debe ser EN_TRAMITE o RESUELTO.");
        }
        r.setRespuesta(s.respuesta().trim());
        r.setEstado(s.estado());
        return ReclamoDTO.desde(reclamoDAO.guardar(r));
    }
}
