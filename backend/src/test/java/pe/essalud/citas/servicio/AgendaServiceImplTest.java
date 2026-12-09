package pe.essalud.citas.servicio;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.excepcion.ReglaNegocioException;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.servicio.impl.AgendaServiceImpl;

class AgendaServiceImplTest {

    private AgendaDAO agendaDAO;
    private CupoDAO cupoDAO;
    private MedicoDAO medicoDAO;
    private ConsultorioDAO consultorioDAO;
    private AgendaServiceImpl servicio;

    @BeforeEach
    void preparar() {
        agendaDAO = mock(AgendaDAO.class);
        cupoDAO = mock(CupoDAO.class);
        medicoDAO = mock(MedicoDAO.class);
        consultorioDAO = mock(ConsultorioDAO.class);
        servicio = new AgendaServiceImpl(agendaDAO, cupoDAO, medicoDAO, consultorioDAO);
        AgendaMedica modelo = Datos.agenda(1, EstadoAgenda.PROGRAMADA);
        when(medicoDAO.buscarPorId(1)).thenReturn(Optional.of(modelo.getMedico()));
        modelo.getMedico().setActivo(true);
        when(consultorioDAO.buscarPorId(1)).thenReturn(Optional.of(modelo.getConsultorio()));
        when(agendaDAO.guardar(any())).thenAnswer(i -> {
            AgendaMedica a = i.getArgument(0);
            a.setIdAgenda(7);
            return a;
        });
    }

    private AgendaRequest solicitud(LocalDate fecha, LocalTime inicio, LocalTime fin, int minutos) {
        return new AgendaRequest(fecha, TurnoAgenda.MANANA, inicio, fin, minutos, 1, 1);
    }

    @Test
    void generaUnCupoLibrePorIntervalo() {
        AgendaDTO dto = servicio.crear(solicitud(LocalDate.now().plusDays(2), LocalTime.of(8, 0), LocalTime.of(10, 0), 30));

        ArgumentCaptor<Cupo> captor = ArgumentCaptor.forClass(Cupo.class);
        verify(cupoDAO, times(4)).guardar(captor.capture());
        assertTrue(captor.getAllValues().stream().allMatch(c -> c.getEstado() == EstadoCupo.LIBRE && !c.isEsAdicional()));
        assertEquals(LocalTime.of(9, 30), captor.getAllValues().get(3).getHoraInicio());
        assertEquals(4, dto.cuposTotales());
        assertEquals(EstadoAgenda.PROGRAMADA, dto.estado());
    }

    @Test
    void ignoraIntervaloIncompletoAlFinal() {
        servicio.crear(solicitud(LocalDate.now().plusDays(2), LocalTime.of(8, 0), LocalTime.of(9, 50), 30));
        verify(cupoDAO, times(3)).guardar(any());
    }

    @Test
    void rechazaFechaPasada() {
        assertThrows(ReglaNegocioException.class,
                () -> servicio.crear(solicitud(LocalDate.now().minusDays(1), LocalTime.of(8, 0), LocalTime.of(10, 0), 30)));
        verify(agendaDAO, never()).guardar(any());
    }

    @Test
    void rechazaAgendaDuplicadaDelMedico() {
        when(agendaDAO.existeAgenda(1, LocalDate.now().plusDays(2), TurnoAgenda.MANANA)).thenReturn(true);
        assertThrows(ReglaNegocioException.class,
                () -> servicio.crear(solicitud(LocalDate.now().plusDays(2), LocalTime.of(8, 0), LocalTime.of(10, 0), 30)));
    }

    @Test
    void publicaSoloAgendasProgramadas() {
        AgendaMedica publicada = Datos.agenda(1, EstadoAgenda.PUBLICADA);
        when(agendaDAO.buscarPorId(1)).thenReturn(Optional.of(publicada));
        assertThrows(ReglaNegocioException.class, () -> servicio.publicar(1));
    }
}
