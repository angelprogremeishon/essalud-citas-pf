package pe.essalud.citas.servicio;

import java.util.List;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.modelo.EstadoListaEspera;
import pe.essalud.citas.seguridad.UsuarioAutenticado;

/** Capa de servicio: lista de espera (CUS-10). */
public interface ListaEsperaService {

    List<ListaEsperaDTO> listar(EstadoListaEspera estado, Integer idEspecialidad, UsuarioAutenticado usuario);

    ListaEsperaDTO registrar(ListaEsperaRequest solicitud, UsuarioAutenticado usuario);

    ListaEsperaDTO cancelar(int idSolicitud, UsuarioAutenticado usuario);
}
