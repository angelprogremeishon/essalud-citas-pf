package pe.essalud.citas.servicio.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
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
import pe.essalud.citas.servicio.CitaService;
import pe.essalud.citas.servicio.NotificacionService;

/** Reglas de negocio de citas (registro, consulta, reprogramación y anulación); cada operación es transaccional. */
@Service
public class CitaServiceImpl implements CitaService {

    private final CitaDAO citaDAO;
    private final CupoDAO cupoDAO;
    private final AseguradoDAO aseguradoDAO;
    private final MovimientoCitaDAO movimientoDAO;
    private final ListaEsperaDAO listaEsperaDAO;
    private final UsuarioDAO usuarioDAO;
    private final NotificacionService notificacionService;

    public CitaServiceImpl(CitaDAO citaDAO, CupoDAO cupoDAO, AseguradoDAO aseguradoDAO, MovimientoCitaDAO movimientoDAO, ListaEsperaDAO listaEsperaDAO, UsuarioDAO usuarioDAO, NotificacionService notificacionService) {
        this.citaDAO = citaDAO;
        this.cupoDAO = cupoDAO;
        this.aseguradoDAO = aseguradoDAO;
        this.movimientoDAO = movimientoDAO;
        this.listaEsperaDAO = listaEsperaDAO;
        this.usuarioDAO = usuarioDAO;
        this.notificacionService = notificacionService;
    }

    private static final DateTimeFormatter FORMATO_CODIGO = DateTimeFormatter.ofPattern("yyMMdd");

    @Override
    @Transactional
    public CitaDetalleDTO registrar(CitaRequest s, UsuarioAutenticado usuario) {
        Asegurado asegurado;
        CanalCita canal;
        if (usuario.es(Rol.ASEGURADO)) {
            asegurado = aseguradoDAO.buscarPorId(usuario.idAsegurado())
                    .orElseThrow(() -> new RecursoNoEncontradoException("El asegurado indicado no existe."));
            canal = CanalCita.WEB;
        } else {
            if (s.numeroDocumento() == null || s.numeroDocumento().isBlank()) {
                throw new SolicitudInvalidaException("numeroDocumento", "es obligatorio");
            }
            if (s.canal() == null) {
                throw new SolicitudInvalidaException("canal", "es obligatorio");
            }
            asegurado = aseguradoDAO.buscarPorDocumento(s.numeroDocumento().trim())
                    .orElseThrow(() -> new RecursoNoEncontradoException("El asegurado indicado no existe."));
            canal = s.canal();
        }
        if (!asegurado.estaAcreditado()) {
            throw new ReglaNegocioException("El asegurado no tiene acreditación vigente; no puede registrar citas.");
        }

        Cupo cupo = cupoDAO.buscarPorIdBloqueando(s.idCupo())
                .orElseThrow(() -> new RecursoNoEncontradoException("El cupo seleccionado no existe."));
        exigirCupoReservable(cupo);

        int idEspecialidad = cupo.getAgenda().getMedico().getEspecialidad().getIdEspecialidad();
        if (citaDAO.existeCitaActivaEnEspecialidad(asegurado.getIdAsegurado(), idEspecialidad)) {
            throw new ReglaNegocioException("El asegurado ya tiene una cita activa en esta especialidad.");
        }

        Cita cita = nuevaCita(asegurado, cupo, canal, s.observacion());
        cupo.setEstado(EstadoCupo.RESERVADO);
        cupoDAO.guardar(cupo);
        notificacionService.notificar(cita, TipoNotificacion.CONFIRMACION, "Su cita " + cita.getCodigo()
                + " fue registrada para el " + cupo.getAgenda().getFecha() + " a las " + cupo.getHoraInicio() + ".");
        return CitaDetalleDTO.desde(cita);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CitaDetalleDTO> listar(EstadoCita estado, String numeroDocumento, LocalDate fecha, UsuarioAutenticado usuario) {
        Integer idAsegurado = usuario.es(Rol.ASEGURADO) ? usuario.idAsegurado() : null;
        Integer idMedico = usuario.es(Rol.MEDICO) ? usuario.idMedico() : null;
        return citaDAO.buscar(estado, numeroDocumento, fecha, idAsegurado, idMedico).stream()
                .map(CitaDetalleDTO::desde).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CitaDetalleDTO obtener(int idCita, UsuarioAutenticado usuario) {
        return CitaDetalleDTO.desde(buscarConAcceso(idCita, usuario));
    }

    @Override
    @Transactional(readOnly = true)
    public ConstanciaDTO constancia(int idCita, UsuarioAutenticado usuario) {
        return ConstanciaDTO.desde(CitaDetalleDTO.desde(buscarConAcceso(idCita, usuario)));
    }

    @Override
    @Transactional
    public CitaDetalleDTO reprogramar(int idCita, ReprogramarRequest s, UsuarioAutenticado usuario) {
        Cita cita = buscarConAcceso(idCita, usuario);
        if (!cita.estaActiva()) {
            throw new ReglaNegocioException("Solo se pueden reprogramar citas PROGRAMADAS o REPROGRAMADAS (estado actual: " + cita.getEstado() + ").");
        }
        Cupo actual = cita.getCupo();
        if (actual.getIdCupo().equals(s.idCupoNuevo())) {
            throw new ReglaNegocioException("El nuevo cupo debe ser distinto al actual.");
        }
        Cupo nuevo = cupoDAO.buscarPorIdBloqueando(s.idCupoNuevo())
                .orElseThrow(() -> new RecursoNoEncontradoException("El cupo seleccionado no existe."));
        exigirCupoReservable(nuevo);
        if (!nuevo.getAgenda().getMedico().getEspecialidad().getIdEspecialidad()
                .equals(actual.getAgenda().getMedico().getEspecialidad().getIdEspecialidad())) {
            throw new ReglaNegocioException("El nuevo cupo debe ser de la misma especialidad de la cita.");
        }

        actual.setEstado(EstadoCupo.LIBRE);
        nuevo.setEstado(EstadoCupo.RESERVADO);
        cupoDAO.guardar(actual);
        cupoDAO.guardar(nuevo);
        cita.setCupo(nuevo);
        cita.setEstado(EstadoCita.REPROGRAMADA);
        citaDAO.guardar(cita);
        registrarMovimiento(cita, TipoMovimiento.REPROGRAMACION, s.motivo(), usuario);
        notificacionService.notificar(cita, TipoNotificacion.REPROGRAMACION, "Su cita " + cita.getCodigo()
                + " fue reprogramada para el " + nuevo.getAgenda().getFecha() + " a las " + nuevo.getHoraInicio() + ".");
        return CitaDetalleDTO.desde(cita);
    }

    @Override
    @Transactional
    public CitaDetalleDTO anular(int idCita, AnularRequest s, UsuarioAutenticado usuario) {
        Cita cita = buscarConAcceso(idCita, usuario);
        if (!cita.estaActiva()) {
            throw new ReglaNegocioException("Solo se pueden anular citas PROGRAMADAS o REPROGRAMADAS (estado actual: " + cita.getEstado() + ").");
        }
        Cupo cupo = cita.getCupo();
        cita.setEstado(EstadoCita.ANULADA);
        citaDAO.guardar(cita);
        cupo.setEstado(EstadoCupo.LIBRE);
        cupoDAO.guardar(cupo);
        registrarMovimiento(cita, TipoMovimiento.ANULACION, s.motivo(), usuario);
        notificacionService.notificar(cita, TipoNotificacion.ANULACION, "Su cita " + cita.getCodigo() + " fue anulada.");
        asignarCupoLiberado(cupo);
        return CitaDetalleDTO.desde(cita);
    }

    /** Ofrece el cupo liberado a la primera solicitud elegible de la lista de espera de la especialidad. */
    private void asignarCupoLiberado(Cupo cupo) {
        AgendaMedica agenda = cupo.getAgenda();
        LocalDateTime inicio = LocalDateTime.of(agenda.getFecha(), cupo.getHoraInicio());
        if (agenda.getEstado() != EstadoAgenda.PUBLICADA || !inicio.isAfter(LocalDateTime.now())) {
            return;
        }
        int idEspecialidad = agenda.getMedico().getEspecialidad().getIdEspecialidad();
        for (ListaEspera solicitud : listaEsperaDAO.pendientesPorEspecialidad(idEspecialidad)) {
            Asegurado asegurado = solicitud.getAsegurado();
            if (!asegurado.estaAcreditado()
                    || citaDAO.existeCitaActivaEnEspecialidad(asegurado.getIdAsegurado(), idEspecialidad)) {
                continue;
            }
            Cita nueva = nuevaCita(asegurado, cupo, CanalCita.PRESENCIAL, "Asignada desde lista de espera");
            cupo.setEstado(EstadoCupo.RESERVADO);
            cupoDAO.guardar(cupo);
            solicitud.setEstado(EstadoListaEspera.ASIGNADA);
            solicitud.setCita(nueva);
            listaEsperaDAO.guardar(solicitud);
            notificacionService.notificar(nueva, TipoNotificacion.CUPO_LIBERADO, "Se liberó un cupo: su cita "
                    + nueva.getCodigo() + " fue programada para el " + agenda.getFecha() + " a las " + cupo.getHoraInicio() + ".");
            return;
        }
    }

    private void exigirCupoReservable(Cupo cupo) {
        if (!cupo.estaLibre() || cupo.getAgenda().getEstado() != EstadoAgenda.PUBLICADA) {
            throw new ReglaNegocioException("El cupo seleccionado ya no está disponible (estado: " + cupo.getEstado() + ").");
        }
    }

    private Cita nuevaCita(Asegurado asegurado, Cupo cupo, CanalCita canal, String observacion) {
        Cita cita = new Cita();
        cita.setCodigo(generarCodigo());
        cita.setFechaRegistro(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));
        cita.setCanal(canal);
        cita.setEstado(EstadoCita.PROGRAMADA);
        cita.setObservacion(observacion);
        cita.setAsegurado(asegurado);
        cita.setCupo(cupo);
        return citaDAO.guardar(cita);
    }

    private void registrarMovimiento(Cita cita, TipoMovimiento tipo, String motivo, UsuarioAutenticado usuario) {
        MovimientoCita m = new MovimientoCita();
        m.setCita(cita);
        m.setTipo(tipo);
        m.setMotivo(motivo.trim());
        m.setFechaHora(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));
        m.setUsuario(usuarioDAO.buscarPorId(usuario.idUsuario())
                .orElseThrow(() -> new RecursoNoEncontradoException("El usuario no existe.")));
        movimientoDAO.guardar(m);
    }

    private Cita buscarConAcceso(int idCita, UsuarioAutenticado usuario) {
        Cita cita = citaDAO.buscarPorId(idCita).orElseThrow(() -> new RecursoNoEncontradoException("La cita indicada no existe."));
        boolean ajenaAsegurado = usuario.es(Rol.ASEGURADO) && !cita.getAsegurado().getIdAsegurado().equals(usuario.idAsegurado());
        boolean ajenaMedico = usuario.es(Rol.MEDICO) && !cita.getCupo().getAgenda().getMedico().getIdMedico().equals(usuario.idMedico());
        if (ajenaAsegurado || ajenaMedico) {
            throw new AccessDeniedException("La cita no le pertenece");
        }
        return cita;
    }

    /** Genera el código CIT-yyMMdd-NNNN (15 caracteres, límite de la columna cita.codigo). */
    private String generarCodigo() {
        String prefijo = "CIT-" + LocalDate.now().format(FORMATO_CODIGO) + "-";
        return prefijo + String.format("%04d", citaDAO.contarPorPrefijoCodigo(prefijo) + 1);
    }
}
