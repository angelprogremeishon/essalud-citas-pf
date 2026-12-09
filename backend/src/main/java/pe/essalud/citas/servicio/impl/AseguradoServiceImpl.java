package pe.essalud.citas.servicio.impl;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.excepcion.*;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.seguridad.UsuarioAutenticado;
import pe.essalud.citas.servicio.AseguradoService;

/** Consulta de acreditación de asegurados. */
@Service
public class AseguradoServiceImpl implements AseguradoService {

    private final AseguradoDAO aseguradoDAO;

    public AseguradoServiceImpl(AseguradoDAO aseguradoDAO) {
        this.aseguradoDAO = aseguradoDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public AcreditacionDTO consultarAcreditacion(String numeroDocumento, UsuarioAutenticado usuario) {
        Asegurado asegurado = aseguradoDAO.buscarPorDocumento(numeroDocumento)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe un asegurado con el documento " + numeroDocumento + "."));
        if (usuario.es(Rol.ASEGURADO) && !asegurado.getIdAsegurado().equals(usuario.idAsegurado())) {
            throw new AccessDeniedException("Solo puede consultar su propia acreditación");
        }
        return AcreditacionDTO.desde(asegurado);
    }
}
