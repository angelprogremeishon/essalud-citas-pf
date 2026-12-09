package pe.essalud.citas.integracion;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/** Pruebas de integración: MockMvc + seguridad real (JWT) + JPA sobre H2 (modo MySQL). */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ApiIntegrationTest {

    private static final Pattern TOKEN = Pattern.compile("\"token\":\"([^\"]+)\"");

    @Autowired
    private MockMvc mvc;

    private String token(String usuario) throws Exception {
        String json = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + usuario + "\",\"password\":\"Essalud2026\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        Matcher m = TOKEN.matcher(json);
        if (!m.find()) {
            throw new AssertionError("Sin token en la respuesta: " + json);
        }
        return m.group(1);
    }

    private MockHttpServletRequestBuilder como(String usuario, MockHttpServletRequestBuilder req) throws Exception {
        return req.header("Authorization", "Bearer " + token(usuario));
    }

    private static String json(String contenido) {
        return contenido;
    }

    @Test
    void loginCorrectoDevuelveTokenYDatosDelUsuario() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"asegurado01\",\"password\":\"Essalud2026\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andExpect(jsonPath("$.rol").value("ASEGURADO"))
                .andExpect(jsonPath("$.idAsegurado").value(1))
                .andExpect(jsonPath("$.numeroDocumento").value("45871236"))
                .andExpect(jsonPath("$.expiraEn").exists());
    }

    @Test
    void loginConClaveIncorrectaDevuelve401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"mala\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.path").value("/api/auth/login"));
    }

    @Test
    void sinTokenDevuelve401ConSobreDeError() throws Exception {
        mvc.perform(get("/api/especialidades"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Unauthorized"));
    }

    @Test
    void meDevuelveLaIdentidadDelToken() throws Exception {
        mvc.perform(como("medico01", get("/api/auth/me")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.rol").value("MEDICO"))
                .andExpect(jsonPath("$.idMedico").value(1));
    }

    @Test
    void rolNoPermitidoDevuelve403() throws Exception {
        mvc.perform(como("asegurado01", post("/api/agendas")).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
        mvc.perform(como("admision01", get("/api/reportes/resumen")))
                .andExpect(status().isForbidden());
    }

    @Test
    void registraCitaConExito() throws Exception {
        mvc.perform(como("admision01", post("/api/citas")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"numeroDocumento\":\"45871236\",\"idCupo\":6,\"canal\":\"PRESENCIAL\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("PROGRAMADA"))
                .andExpect(jsonPath("$.idCupo").value(6))
                .andExpect(jsonPath("$.idEspecialidad").value(2))
                .andExpect(jsonPath("$.horaInicio").value("14:30"));
        mvc.perform(como("admision01", get("/api/notificaciones")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].tipo").value("CONFIRMACION"))
                .andExpect(jsonPath("$[0].estado").value("ENVIADA"));
    }

    @Test
    void cupoOcupadoDevuelve409() throws Exception {
        mvc.perform(como("admision01", post("/api/citas")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"numeroDocumento\":\"40125987\",\"idCupo\":1,\"canal\":\"WEB\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message", containsString("ya no está disponible")));
    }

    @Test
    void aseguradoNoVigenteDevuelve409() throws Exception {
        mvc.perform(como("admision01", post("/api/citas")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"numeroDocumento\":\"43698521\",\"idCupo\":6,\"canal\":\"WEB\"}"))
                .andExpect(status().isConflict());
    }

    @Test
    void validacionDevuelve400ConFieldErrors() throws Exception {
        mvc.perform(como("admision01", post("/api/citas")).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.idCupo").value("es obligatorio"));
    }

    @Test
    void aseguradoSoloVeSusCitas() throws Exception {
        mvc.perform(como("asegurado01", get("/api/citas")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].numeroDocumento").value("45871236"));
        mvc.perform(como("asegurado01", get("/api/citas/2")))
                .andExpect(status().isForbidden());
    }

    @Test
    void anularCitaAsignaElCupoALaListaDeEspera() throws Exception {
        mvc.perform(como("admision01", patch("/api/citas/1/anular")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"motivo\":\"No puede asistir\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("ANULADA"));
        mvc.perform(como("admision01", get("/api/citas?numeroDocumento=72458963")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].estado").value("PROGRAMADA"));
        mvc.perform(como("admision01", get("/api/lista-espera?estado=ASIGNADA")))
                .andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    void agendaGeneraCuposAlCrearse() throws Exception {
        String fecha = java.time.LocalDate.now().plusDays(10).toString();
        mvc.perform(como("programador01", post("/api/agendas")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fecha\":\"" + fecha + "\",\"turno\":\"MANANA\",\"horaInicio\":\"08:00\",\"horaFin\":\"10:00\","
                                + "\"minutosPorCupo\":30,\"idMedico\":1,\"idConsultorio\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.cuposTotales").value(4))
                .andExpect(jsonPath("$.estado").value("PROGRAMADA"));
    }

    @Test
    void cuposDisponiblesSoloLibresDeAgendasPublicadas() throws Exception {
        mvc.perform(como("asegurado01", get("/api/cupos/disponibles?idEspecialidad=2")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(6)))
                .andExpect(jsonPath("$[0].esAdicional").value(false));
    }

    @Test
    void acreditacionDeOtroAseguradoDevuelve403() throws Exception {
        mvc.perform(como("asegurado01", get("/api/asegurados/40125987/acreditacion")))
                .andExpect(status().isForbidden());
        mvc.perform(como("admision01", get("/api/asegurados/43698521/acreditacion")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vigente").value(false));
    }

    @Test
    void reporteResumenParaJefeDeServicio() throws Exception {
        mvc.perform(como("jefe01", get("/api/reportes/resumen")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCitas").value(3))
                .andExpect(jsonPath("$.porEstado.PROGRAMADA").value(3))
                .andExpect(jsonPath("$.porCanal.WEB").value(1))
                .andExpect(jsonPath("$.listaEsperaPendiente").value(2))
                .andExpect(jsonPath("$.porEspecialidad", hasSize(3)));
    }

    @Test
    void medicoRegistraAtencionDeSuCita() throws Exception {
        mvc.perform(como("medico01", post("/api/atenciones")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"idCita\":1,\"asistio\":true,\"diagnosticoCie10\":\"J00\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estadoCita").value("ATENDIDA"));
        mvc.perform(como("medico01", post("/api/atenciones")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"idCita\":1,\"asistio\":true}"))
                .andExpect(status().isConflict());
    }

    @Test
    void reclamoDelAseguradoYRespuestaDeAdmision() throws Exception {
        mvc.perform(como("asegurado01", post("/api/reclamos")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"descripcion\":\"Demora en la atencion\",\"idCita\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("REGISTRADO"))
                .andExpect(jsonPath("$.codigoCita", startsWith("CIT-")));
        mvc.perform(como("admision01", patch("/api/reclamos/1/responder")).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"respuesta\":\"Atendido\",\"estado\":\"RESUELTO\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("RESUELTO"));
    }
}
