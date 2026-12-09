package pe.essalud.citas.servicio.impl;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.excepcion.*;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;
import pe.essalud.citas.servicio.ListaEsperaService;

/** Lista de espera por especialidad. */
@Service
public class ListaEsperaServiceImpl implements ListaEsperaService {

    private final ListaEsperaDAO listaEsperaDAO;
    private final AseguradoDAO aseguradoDAO;
    private final EspecialidadDAO especialidadDAO;

    public ListaEsperaServiceImpl(ListaEsperaDAO listaEsperaDAO, AseguradoDAO aseguradoDAO, EspecialidadDAO especialidadDAO) {
        this.listaEsperaDAO = listaEsperaDAO;
        this.aseguradoDAO = aseguradoDAO;
        this.especialidadDAO = especialidadDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ListaEsperaDTO> listar(EstadoListaEspera estado, Integer idEspecialidad, UsuarioAutenticado usuario) {
        Integer idAsegurado = usuario.es(Rol.ASEGURADO) ? usuario.idAsegurado() : null;
        return listaEsperaDAO.listar(estado, idEspecialidad, idAsegurado).stream().map(ListaEsperaDTO::desde).toList();
    }

    @Override
    @Transactional
    public ListaEsperaDTO registrar(ListaEsperaRequest s, UsuarioAutenticado usuario) {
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
        Especialidad especialidad = especialidadDAO.buscarPorId(s.idEspecialidad())
                .filter(Especialidad::isActivo)
                .orElseThrow(() -> new RecursoNoEncontradoException("La especialidad no existe o está inactiva."));
        if (listaEsperaDAO.existePendiente(asegurado.getIdAsegurado(), especialidad.getIdEspecialidad())) {
            throw new ReglaNegocioException("El asegurado ya tiene una solicitud pendiente en esta especialidad.");
        }
        ListaEspera l = new ListaEspera();
        l.setAsegurado(asegurado);
        l.setEspecialidad(especialidad);
        l.setPrioridad(s.prioridad());
        l.setEstado(EstadoListaEspera.PENDIENTE);
        l.setFechaSolicitud(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));
        return ListaEsperaDTO.desde(listaEsperaDAO.guardar(l));
    }

    @Override
    @Transactional
    public ListaEsperaDTO cancelar(int idSolicitud, UsuarioAutenticado usuario) {
        ListaEspera l = listaEsperaDAO.buscarPorId(idSolicitud)
                .orElseThrow(() -> new RecursoNoEncontradoException("La solicitud no existe."));
        if (usuario.es(Rol.ASEGURADO) && !l.getAsegurado().getIdAsegurado().equals(usuario.idAsegurado())) {
            throw new AccessDeniedException("La solicitud no le pertenece");
        }
        if (l.getEstado() != EstadoListaEspera.PENDIENTE) {
            throw new ReglaNegocioException("Solo se pueden cancelar solicitudes PENDIENTES.");
        }
        l.setEstado(EstadoListaEspera.CANCELADA);
        return ListaEsperaDTO.desde(listaEsperaDAO.guardar(l));
    }
}
