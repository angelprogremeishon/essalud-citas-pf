package pe.essalud.citas.servicio.impl;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.excepcion.*;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.servicio.MedicoService;

/** Gestión de médicos (borrado lógico, CMP único). */
@Service
public class MedicoServiceImpl implements MedicoService {

    private final MedicoDAO medicoDAO;
    private final EspecialidadDAO especialidadDAO;
    private final CentroDAO centroDAO;

    public MedicoServiceImpl(MedicoDAO medicoDAO, EspecialidadDAO especialidadDAO, CentroDAO centroDAO) {
        this.medicoDAO = medicoDAO;
        this.especialidadDAO = especialidadDAO;
        this.centroDAO = centroDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public List<MedicoDTO> listar(Integer idEspecialidad) {
        return medicoDAO.listarActivos(idEspecialidad).stream().map(MedicoDTO::desde).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public MedicoDTO obtener(int id) {
        return MedicoDTO.desde(buscar(id));
    }

    @Override
    @Transactional
    public MedicoDTO crear(MedicoRequest s) {
        if (medicoDAO.existePorCmp(s.cmp(), null)) {
            throw new ReglaNegocioException("Ya existe un médico con el CMP " + s.cmp() + ".");
        }
        Medico m = new Medico();
        m.setActivo(true);
        return MedicoDTO.desde(medicoDAO.guardar(aplicar(m, s)));
    }

    @Override
    @Transactional
    public MedicoDTO actualizar(int id, MedicoRequest s) {
        Medico m = buscar(id);
        if (medicoDAO.existePorCmp(s.cmp(), id)) {
            throw new ReglaNegocioException("Ya existe un médico con el CMP " + s.cmp() + ".");
        }
        return MedicoDTO.desde(medicoDAO.guardar(aplicar(m, s)));
    }

    @Override
    @Transactional
    public void desactivar(int id) {
        Medico m = buscar(id);
        m.setActivo(false);
        medicoDAO.guardar(m);
    }

    private Medico aplicar(Medico m, MedicoRequest s) {
        m.setCmp(s.cmp().trim());
        m.setRne(s.rne());
        m.setNombres(s.nombres().trim());
        m.setApellidos(s.apellidos().trim());
        m.setEspecialidad(especialidadDAO.buscarPorId(s.idEspecialidad())
                .orElseThrow(() -> new RecursoNoEncontradoException("La especialidad no existe.")));
        m.setCentro(centroDAO.buscarPorId(s.idCentro())
                .orElseThrow(() -> new RecursoNoEncontradoException("El centro asistencial no existe.")));
        return m;
    }

    private Medico buscar(int id) {
        return medicoDAO.buscarPorId(id).orElseThrow(() -> new RecursoNoEncontradoException("El médico no existe."));
    }
}
