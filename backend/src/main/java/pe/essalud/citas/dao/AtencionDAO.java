package pe.essalud.citas.dao;

import pe.essalud.citas.modelo.Atencion;

/** Capa DAO: acceso a datos de atenciones. */
public interface AtencionDAO {

    Atencion guardar(Atencion atencion);

    boolean existePorCita(int idCita);
}
