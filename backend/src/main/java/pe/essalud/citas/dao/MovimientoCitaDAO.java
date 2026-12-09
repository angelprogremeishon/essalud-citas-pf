package pe.essalud.citas.dao;

import pe.essalud.citas.modelo.MovimientoCita;

/** Capa DAO: acceso a datos de movimientos de cita. */
public interface MovimientoCitaDAO {

    MovimientoCita guardar(MovimientoCita movimiento);
}
