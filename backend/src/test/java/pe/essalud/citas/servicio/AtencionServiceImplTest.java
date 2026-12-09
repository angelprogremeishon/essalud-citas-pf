package pe.essalud.citas.servicio;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.excepcion.ReglaNegocioException;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;
import pe.essalud.citas.servicio.impl.AtencionServiceImpl;

class AtencionServiceImplTest {

    private static final UsuarioAutenticado MEDICO = new UsuarioAutenticado(4, "medico01", Rol.MEDICO, null, 1);

    private AtencionDAO atencionDAO;
    private CitaDAO citaDAO;
    private AtencionServiceImpl servicio;

    @BeforeEach
    void preparar() {
        atencionDAO = mock(AtencionDAO.class);
        citaDAO = mock(CitaDAO.class);
        servicio = new AtencionServiceImpl(atencionDAO, citaDAO);
        when(atencionDAO.guardar(any())).thenAnswer(i -> i.getArgument(0));
    }

    private Cita cita(EstadoCita estado) {
        return Datos.cita(5, estado, Datos.asegurado(1, EstadoAcreditacion.VIGENTE), Datos.cupo(10, EstadoCupo.RESERVADO, 1));
    }

    @Test
    void asistenciaMarcaCitaAtendida() {
        Cita cita = cita(EstadoCita.PROGRAMADA);
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(cita));

        AtencionDTO dto = servicio.registrar(new AtencionRequest(5, true, "J00", "Control"), MEDICO);

        assertEquals(EstadoCita.ATENDIDA, cita.getEstado());
        assertTrue(dto.asistio());
    }

    @Test
    void inasistenciaMarcaNoAsistio() {
        Cita cita = cita(EstadoCita.REPROGRAMADA);
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(cita));

        servicio.registrar(new AtencionRequest(5, false, null, null), MEDICO);

        assertEquals(EstadoCita.NO_ASISTIO, cita.getEstado());
    }

    @Test
    void rechazaAtencionDuplicada() {
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(cita(EstadoCita.PROGRAMADA)));
        when(atencionDAO.existePorCita(5)).thenReturn(true);

        assertThrows(ReglaNegocioException.class, () -> servicio.registrar(new AtencionRequest(5, true, null, null), MEDICO));
        verify(atencionDAO, never()).guardar(any());
    }

    @Test
    void rechazaCitaDeOtroMedico() {
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(cita(EstadoCita.PROGRAMADA)));
        UsuarioAutenticado otro = new UsuarioAutenticado(9, "medico02", Rol.MEDICO, null, 2);

        assertThrows(AccessDeniedException.class, () -> servicio.registrar(new AtencionRequest(5, true, null, null), otro));
    }
}
