package pe.essalud.citas.servicio;

import java.time.LocalDate;
import java.time.LocalTime;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;

/** Fabrica de objetos de dominio para las pruebas unitarias. */
final class Datos {

    static final UsuarioAutenticado ADMISION = new UsuarioAutenticado(2, "admision01", Rol.ADMISION, null, null);

    private Datos() {
    }

    static Asegurado asegurado(int id, EstadoAcreditacion estado) {
        Asegurado a = new Asegurado();
        a.setIdAsegurado(id);
        a.setNumeroDocumento("4587123" + id);
        a.setNombres("Maria");
        a.setApellidos("Quispe");
        a.setCorreo("m@correo.pe");
        a.setEstadoAcreditacion(estado);
        return a;
    }

    static AgendaMedica agenda(int idEspecialidad, EstadoAgenda estado) {
        Especialidad e = new Especialidad();
        e.setIdEspecialidad(idEspecialidad);
        e.setNombre("Cardiologia");
        CentroAsistencial c = new CentroAsistencial();
        c.setNombre("Hospital");
        Medico m = new Medico();
        m.setIdMedico(1);
        m.setNombres("Ana");
        m.setApellidos("Salazar");
        m.setEspecialidad(e);
        m.setCentro(c);
        Consultorio co = new Consultorio();
        co.setIdConsultorio(1);
        co.setNumero("101");
        co.setPiso(1);
        co.setCentro(c);
        AgendaMedica a = new AgendaMedica();
        a.setIdAgenda(1);
        a.setFecha(LocalDate.now().plusDays(1));
        a.setTurno(TurnoAgenda.MANANA);
        a.setHoraInicio(LocalTime.of(8, 0));
        a.setHoraFin(LocalTime.of(10, 0));
        a.setMinutosPorCupo(30);
        a.setEstado(estado);
        a.setMedico(m);
        a.setConsultorio(co);
        return a;
    }

    static Cupo cupo(int id, EstadoCupo estado, int idEspecialidad) {
        Cupo c = new Cupo();
        c.setIdCupo(id);
        c.setEstado(estado);
        c.setHoraInicio(LocalTime.of(8, 0));
        c.setHoraFin(LocalTime.of(8, 30));
        c.setAgenda(agenda(idEspecialidad, EstadoAgenda.PUBLICADA));
        return c;
    }

    static Cita cita(int id, EstadoCita estado, Asegurado asegurado, Cupo cupo) {
        Cita c = new Cita();
        c.setIdCita(id);
        c.setCodigo("CIT-261202-000" + id);
        c.setEstado(estado);
        c.setCanal(CanalCita.WEB);
        c.setAsegurado(asegurado);
        c.setCupo(cupo);
        return c;
    }
}
