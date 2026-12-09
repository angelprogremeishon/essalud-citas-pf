package pe.essalud.citas.servicio.impl;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.servicio.CentroService;

/** Catálogo de centros y consultorios. */
@Service
public class CentroServiceImpl implements CentroService {

    private final CentroDAO centroDAO;
    private final ConsultorioDAO consultorioDAO;

    public CentroServiceImpl(CentroDAO centroDAO, ConsultorioDAO consultorioDAO) {
        this.centroDAO = centroDAO;
        this.consultorioDAO = consultorioDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CentroDTO> listarCentros() {
        return centroDAO.listar().stream().map(c -> new CentroDTO(c.getIdCentro(), c.getNombre())).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ConsultorioDTO> listarConsultorios(Integer idCentro) {
        return consultorioDAO.listarActivos(idCentro).stream()
                .map(c -> new ConsultorioDTO(c.getIdConsultorio(), c.getNumero(), c.getPiso())).toList();
    }
}
