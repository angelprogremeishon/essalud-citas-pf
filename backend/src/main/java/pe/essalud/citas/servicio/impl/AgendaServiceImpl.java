package pe.essalud.citas.servicio.impl;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.excepcion.*;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.servicio.AgendaService;

/** Agendas médicas: creación con generación automática de cupos, publicación y cierre. */
@Service
public class AgendaServiceImpl implements AgendaService {

    private final AgendaDAO agendaDAO;
    private final CupoDAO cupoDAO;
    private final MedicoDAO medicoDAO;
    private final ConsultorioDAO consultorioDAO;

    public AgendaServiceImpl(AgendaDAO agendaDAO, CupoDAO cupoDAO, MedicoDAO medicoDAO, ConsultorioDAO consultorioDAO) {
        this.agendaDAO = agendaDAO;
        this.cupoDAO = cupoDAO;
        this.medicoDAO = medicoDAO;
        this.consultorioDAO = consultorioDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AgendaDTO> listar(LocalDate desde, LocalDate hasta, Integer idMedico) {
        return agendaDAO.listar(desde, hasta, idMedico).stream().map(this::resumen).toList();
    }

    @Override
    @Transactional
    public AgendaDTO crear(AgendaRequest s) {
        if (s.fecha().isBefore(LocalDate.now())) {
            throw new ReglaNegocioException("No se puede programar una agenda en una fecha pasada.");
        }
        if (!s.horaFin().isAfter(s.horaInicio())) {
            throw new ReglaNegocioException("La hora de fin debe ser posterior a la hora de inicio.");
        }
        Medico medico = medicoDAO.buscarPorId(s.idMedico())
                .filter(Medico::isActivo)
                .orElseThrow(() -> new RecursoNoEncontradoException("El médico no existe o está inactivo."));
        Consultorio consultorio = consultorioDAO.buscarPorId(s.idConsultorio())
                .orElseThrow(() -> new RecursoNoEncontradoException("El consultorio no existe."));
        if (agendaDAO.existeAgenda(s.idMedico(), s.fecha(), s.turno())) {
            throw new ReglaNegocioException("El médico ya tiene una agenda en esa fecha y turno.");
        }

        AgendaMedica agenda = new AgendaMedica();
        agenda.setFecha(s.fecha());
        agenda.setTurno(s.turno());
        agenda.setHoraInicio(s.horaInicio());
        agenda.setHoraFin(s.horaFin());
        agenda.setMinutosPorCupo(s.minutosPorCupo());
        agenda.setEstado(EstadoAgenda.PROGRAMADA);
        agenda.setMedico(medico);
        agenda.setConsultorio(consultorio);
        agenda = agendaDAO.guardar(agenda);

        int total = generarCupos(agenda);
        return AgendaDTO.desde(agenda, total, total);
    }

    @Override
    @Transactional
    public AgendaDTO publicar(int idAgenda) {
        AgendaMedica agenda = buscar(idAgenda);
        if (agenda.getEstado() != EstadoAgenda.PROGRAMADA) {
            throw new ReglaNegocioException("Solo se puede publicar una agenda en estado PROGRAMADA.");
        }
        agenda.setEstado(EstadoAgenda.PUBLICADA);
        return resumen(agendaDAO.guardar(agenda));
    }

    @Override
    @Transactional
    public AgendaDTO cerrar(int idAgenda) {
        AgendaMedica agenda = buscar(idAgenda);
        if (agenda.getEstado() == EstadoAgenda.CERRADA) {
            throw new ReglaNegocioException("La agenda ya está cerrada.");
        }
        agenda.setEstado(EstadoAgenda.CERRADA);
        return resumen(agendaDAO.guardar(agenda));
    }

    @Override
    @Transactional
    public CupoDisponibleDTO agregarCupoAdicional(int idAgenda, CupoAdicionalRequest s) {
        AgendaMedica agenda = buscar(idAgenda);
        if (agenda.getEstado() != EstadoAgenda.PUBLICADA) {
            throw new ReglaNegocioException("Solo se pueden agregar cupos adicionales a una agenda PUBLICADA.");
        }
        if (!s.horaFin().isAfter(s.horaInicio())) {
            throw new ReglaNegocioException("La hora de fin debe ser posterior a la hora de inicio.");
        }
        return CupoDisponibleDTO.desde(cupoDAO.guardar(nuevoCupo(agenda, s.horaInicio(), s.horaFin(), true)));
    }

    /** Genera un cupo LIBRE por cada intervalo completo de {@code minutosPorCupo} dentro del horario. */
    private int generarCupos(AgendaMedica agenda) {
        long minutos = Duration.between(agenda.getHoraInicio(), agenda.getHoraFin()).toMinutes();
        int paso = agenda.getMinutosPorCupo();
        int cantidad = (int) (minutos / paso);
        for (int i = 0; i < cantidad; i++) {
            LocalTime inicio = agenda.getHoraInicio().plusMinutes((long) i * paso);
            cupoDAO.guardar(nuevoCupo(agenda, inicio, inicio.plusMinutes(paso), false));
        }
        return cantidad;
    }

    private Cupo nuevoCupo(AgendaMedica agenda, LocalTime inicio, LocalTime fin, boolean adicional) {
        Cupo cupo = new Cupo();
        cupo.setAgenda(agenda);
        cupo.setHoraInicio(inicio);
        cupo.setHoraFin(fin);
        cupo.setEsAdicional(adicional);
        cupo.setEstado(EstadoCupo.LIBRE);
        return cupo;
    }

    private AgendaMedica buscar(int id) {
        return agendaDAO.buscarPorId(id).orElseThrow(() -> new RecursoNoEncontradoException("La agenda no existe."));
    }

    private AgendaDTO resumen(AgendaMedica a) {
        return AgendaDTO.desde(a, cupoDAO.contarPorAgenda(a.getIdAgenda()), cupoDAO.contarLibresPorAgenda(a.getIdAgenda()));
    }
}
