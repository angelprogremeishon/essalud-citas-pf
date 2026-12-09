package pe.essalud.citas.servicio;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.excepcion.ReglaNegocioException;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.servicio.impl.CitaServiceImpl;

/** Pruebas unitarias de las reglas de negocio de citas, con los DAO simulados (Mockito). */
class CitaServiceImplTest {

    private CitaDAO citaDAO;
    private CupoDAO cupoDAO;
    private AseguradoDAO aseguradoDAO;
    private ListaEsperaDAO listaEsperaDAO;
    private MovimientoCitaDAO movimientoDAO;
    private UsuarioDAO usuarioDAO;
    private NotificacionService notificacionService;
    private CitaServiceImpl servicio;

    @BeforeEach
    void preparar() {
        citaDAO = mock(CitaDAO.class);
        cupoDAO = mock(CupoDAO.class);
        aseguradoDAO = mock(AseguradoDAO.class);
        listaEsperaDAO = mock(ListaEsperaDAO.class);
        movimientoDAO = mock(MovimientoCitaDAO.class);
        usuarioDAO = mock(UsuarioDAO.class);
        notificacionService = mock(NotificacionService.class);
        servicio = new CitaServiceImpl(citaDAO, cupoDAO, aseguradoDAO, movimientoDAO, listaEsperaDAO, usuarioDAO,
                notificacionService);
        when(citaDAO.guardar(any(Cita.class))).thenAnswer(i -> {
            Cita c = i.getArgument(0);
            if (c.getIdCita() == null) {
                c.setIdCita(99);
            }
            return c;
        });
        when(usuarioDAO.buscarPorId(2)).thenReturn(Optional.of(new Usuario()));
    }

    private CitaRequest solicitud() {
        return new CitaRequest("45871231", 10, CanalCita.PRESENCIAL, null);
    }

    @Test
    void rechazaAseguradoNoVigente() {
        when(aseguradoDAO.buscarPorDocumento("45871231")).thenReturn(Optional.of(Datos.asegurado(1, EstadoAcreditacion.NO_VIGENTE)));

        ReglaNegocioException ex = assertThrows(ReglaNegocioException.class, () -> servicio.registrar(solicitud(), Datos.ADMISION));

        assertEquals("El asegurado no tiene acreditación vigente; no puede registrar citas.", ex.getMessage());
        verify(citaDAO, never()).guardar(any());
    }

    @Test
    void rechazaCupoOcupado() {
        when(aseguradoDAO.buscarPorDocumento("45871231")).thenReturn(Optional.of(Datos.asegurado(1, EstadoAcreditacion.VIGENTE)));
        when(cupoDAO.buscarPorIdBloqueando(10)).thenReturn(Optional.of(Datos.cupo(10, EstadoCupo.RESERVADO, 2)));

        ReglaNegocioException ex = assertThrows(ReglaNegocioException.class, () -> servicio.registrar(solicitud(), Datos.ADMISION));

        assertEquals("El cupo seleccionado ya no está disponible (estado: RESERVADO).", ex.getMessage());
        verify(citaDAO, never()).guardar(any());
    }

    @Test
    void rechazaSegundaCitaActivaEnLaMismaEspecialidad() {
        when(aseguradoDAO.buscarPorDocumento("45871231")).thenReturn(Optional.of(Datos.asegurado(1, EstadoAcreditacion.VIGENTE)));
        when(cupoDAO.buscarPorIdBloqueando(10)).thenReturn(Optional.of(Datos.cupo(10, EstadoCupo.LIBRE, 2)));
        when(citaDAO.existeCitaActivaEnEspecialidad(1, 2)).thenReturn(true);

        ReglaNegocioException ex = assertThrows(ReglaNegocioException.class, () -> servicio.registrar(solicitud(), Datos.ADMISION));

        assertEquals("El asegurado ya tiene una cita activa en esta especialidad.", ex.getMessage());
        verify(citaDAO, never()).guardar(any());
    }

    @Test
    void registraCitaReservaCupoYNotifica() {
        Cupo cupo = Datos.cupo(10, EstadoCupo.LIBRE, 2);
        when(aseguradoDAO.buscarPorDocumento("45871231")).thenReturn(Optional.of(Datos.asegurado(1, EstadoAcreditacion.VIGENTE)));
        when(cupoDAO.buscarPorIdBloqueando(10)).thenReturn(Optional.of(cupo));
        when(citaDAO.contarPorPrefijoCodigo(anyString())).thenReturn(3);

        CitaDetalleDTO cita = servicio.registrar(solicitud(), Datos.ADMISION);

        assertEquals(99, cita.idCita());
        assertEquals(EstadoCita.PROGRAMADA, cita.estado());
        assertEquals(15, cita.codigo().length());
        assertTrue(cita.codigo().endsWith("-0004"));
        assertEquals(EstadoCupo.RESERVADO, cupo.getEstado());
        verify(notificacionService).notificar(any(Cita.class), eq(TipoNotificacion.CONFIRMACION), anyString());
    }

    @Test
    void anularLiberaCupoYAsignaListaDeEspera() {
        Asegurado titular = Datos.asegurado(1, EstadoAcreditacion.VIGENTE);
        Asegurado enEspera = Datos.asegurado(3, EstadoAcreditacion.VIGENTE);
        Cupo cupo = Datos.cupo(10, EstadoCupo.RESERVADO, 1);
        Cita cita = Datos.cita(5, EstadoCita.PROGRAMADA, titular, cupo);
        ListaEspera solicitud = new ListaEspera();
        solicitud.setAsegurado(enEspera);
        solicitud.setEstado(EstadoListaEspera.PENDIENTE);
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(cita));
        when(listaEsperaDAO.pendientesPorEspecialidad(1)).thenReturn(List.of(solicitud));
        when(citaDAO.existeCitaActivaEnEspecialidad(3, 1)).thenReturn(false);

        CitaDetalleDTO resultado = servicio.anular(5, new AnularRequest("No puede asistir"), Datos.ADMISION);

        assertEquals(EstadoCita.ANULADA, resultado.estado());
        assertEquals(EstadoCupo.RESERVADO, cupo.getEstado(), "el cupo liberado se reasigna a la lista de espera");
        assertEquals(EstadoListaEspera.ASIGNADA, solicitud.getEstado());
        assertNotNull(solicitud.getCita());
        verify(movimientoDAO).guardar(argThat(m -> m.getTipo() == TipoMovimiento.ANULACION));
        verify(notificacionService).notificar(eq(cita), eq(TipoNotificacion.ANULACION), anyString());
        verify(notificacionService).notificar(any(Cita.class), eq(TipoNotificacion.CUPO_LIBERADO), anyString());
    }

    @Test
    void anularSinListaDeEsperaDejaElCupoLibre() {
        Cupo cupo = Datos.cupo(10, EstadoCupo.RESERVADO, 1);
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(Datos.cita(5, EstadoCita.PROGRAMADA, Datos.asegurado(1, EstadoAcreditacion.VIGENTE), cupo)));
        when(listaEsperaDAO.pendientesPorEspecialidad(1)).thenReturn(List.of());

        servicio.anular(5, new AnularRequest("motivo"), Datos.ADMISION);

        assertEquals(EstadoCupo.LIBRE, cupo.getEstado());
    }

    @Test
    void noAnulaCitaYaAnulada() {
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(Datos.cita(5, EstadoCita.ANULADA, Datos.asegurado(1, EstadoAcreditacion.VIGENTE), Datos.cupo(10, EstadoCupo.LIBRE, 1))));

        assertThrows(ReglaNegocioException.class, () -> servicio.anular(5, new AnularRequest("motivo"), Datos.ADMISION));
        verify(cupoDAO, never()).guardar(any());
    }

    @Test
    void reprogramaLiberaCupoAnteriorYReservaElNuevo() {
        Cupo actual = Datos.cupo(10, EstadoCupo.RESERVADO, 2);
        Cupo nuevo = Datos.cupo(11, EstadoCupo.LIBRE, 2);
        Cita cita = Datos.cita(5, EstadoCita.PROGRAMADA, Datos.asegurado(1, EstadoAcreditacion.VIGENTE), actual);
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(cita));
        when(cupoDAO.buscarPorIdBloqueando(11)).thenReturn(Optional.of(nuevo));

        CitaDetalleDTO r = servicio.reprogramar(5, new ReprogramarRequest(11, "Cruce de horario"), Datos.ADMISION);

        assertEquals(EstadoCita.REPROGRAMADA, r.estado());
        assertEquals(11, r.idCupo());
        assertEquals(EstadoCupo.LIBRE, actual.getEstado());
        assertEquals(EstadoCupo.RESERVADO, nuevo.getEstado());
        verify(movimientoDAO).guardar(argThat(m -> m.getTipo() == TipoMovimiento.REPROGRAMACION));
    }

    @Test
    void reprogramarRechazaCupoDeOtraEspecialidad() {
        Cita cita = Datos.cita(5, EstadoCita.PROGRAMADA, Datos.asegurado(1, EstadoAcreditacion.VIGENTE), Datos.cupo(10, EstadoCupo.RESERVADO, 2));
        when(citaDAO.buscarPorId(5)).thenReturn(Optional.of(cita));
        when(cupoDAO.buscarPorIdBloqueando(11)).thenReturn(Optional.of(Datos.cupo(11, EstadoCupo.LIBRE, 3)));

        assertThrows(ReglaNegocioException.class, () -> servicio.reprogramar(5, new ReprogramarRequest(11, "x"), Datos.ADMISION));
    }
}
