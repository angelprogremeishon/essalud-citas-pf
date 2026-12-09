package pe.essalud.citas.servicio.impl;

import java.time.LocalDate;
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
import pe.essalud.citas.servicio.AtencionService;

/** Registro de la atención médica (asistencia o inasistencia). */
@Service
public class AtencionServiceImpl implements AtencionService {

    private final AtencionDAO atencionDAO;
    private final CitaDAO citaDAO;

    public AtencionServiceImpl(AtencionDAO atencionDAO, CitaDAO citaDAO) {
        this.atencionDAO = atencionDAO;
        this.citaDAO = citaDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CitaDetalleDTO> pendientes(LocalDate fecha, UsuarioAutenticado usuario) {
        Integer idMedico = usuario.es(Rol.MEDICO) ? usuario.idMedico() : null;
        return citaDAO.pendientesDeAtencion(idMedico, fecha != null ? fecha : LocalDate.now()).stream()
                .map(CitaDetalleDTO::desde).toList();
    }

    @Override
    @Transactional
    public AtencionDTO registrar(AtencionRequest s, UsuarioAutenticado usuario) {
        Cita cita = citaDAO.buscarPorId(s.idCita())
                .orElseThrow(() -> new RecursoNoEncontradoException("La cita indicada no existe."));
        if (usuario.es(Rol.MEDICO) && !cita.getCupo().getAgenda().getMedico().getIdMedico().equals(usuario.idMedico())) {
            throw new AccessDeniedException("La cita no pertenece a su agenda");
        }
        if (atencionDAO.existePorCita(cita.getIdCita())) {
            throw new ReglaNegocioException("La atención de esta cita ya fue registrada.");
        }
        if (!cita.estaActiva()) {
            throw new ReglaNegocioException("Solo se puede registrar la atención de citas PROGRAMADAS o REPROGRAMADAS (estado actual: " + cita.getEstado() + ").");
        }
        Atencion a = new Atencion();
        a.setCita(cita);
        a.setAsistio(s.asistio());
        a.setDiagnosticoCie10(s.diagnosticoCie10());
        a.setObservacion(s.observacion());
        a.setFechaHora(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));
        cita.setEstado(s.asistio() ? EstadoCita.ATENDIDA : EstadoCita.NO_ASISTIO);
        citaDAO.guardar(cita);
        return AtencionDTO.desde(atencionDAO.guardar(a));
    }
}
