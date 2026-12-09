package pe.essalud.citas.servicio.impl;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.essalud.citas.dto.*;
import pe.essalud.citas.dao.*;
import pe.essalud.citas.excepcion.*;
import pe.essalud.citas.modelo.*;
import pe.essalud.citas.servicio.EspecialidadService;

/** Gestión de especialidades (borrado lógico). */
@Service
public class EspecialidadServiceImpl implements EspecialidadService {

    private final EspecialidadDAO especialidadDAO;

    public EspecialidadServiceImpl(EspecialidadDAO especialidadDAO) {
        this.especialidadDAO = especialidadDAO;
    }

    @Override
    @Transactional(readOnly = true)
    public List<EspecialidadDTO> listar(boolean soloActivas) {
        return especialidadDAO.listar(soloActivas).stream().map(EspecialidadDTO::desde).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public EspecialidadDTO obtener(int id) {
        return EspecialidadDTO.desde(buscar(id));
    }

    @Override
    @Transactional
    public EspecialidadDTO crear(EspecialidadRequest s) {
        validarNombre(s.nombre(), null);
        Especialidad e = new Especialidad();
        e.setNombre(s.nombre().trim());
        e.setDescripcion(s.descripcion());
        e.setActivo(s.activo() == null || s.activo());
        return EspecialidadDTO.desde(especialidadDAO.guardar(e));
    }

    @Override
    @Transactional
    public EspecialidadDTO actualizar(int id, EspecialidadRequest s) {
        Especialidad e = buscar(id);
        validarNombre(s.nombre(), id);
        e.setNombre(s.nombre().trim());
        e.setDescripcion(s.descripcion());
        if (s.activo() != null) {
            e.setActivo(s.activo());
        }
        return EspecialidadDTO.desde(especialidadDAO.guardar(e));
    }

    @Override
    @Transactional
    public void desactivar(int id) {
        Especialidad e = buscar(id);
        e.setActivo(false);
        especialidadDAO.guardar(e);
    }

    private Especialidad buscar(int id) {
        return especialidadDAO.buscarPorId(id).orElseThrow(() -> new RecursoNoEncontradoException("La especialidad no existe."));
    }

    private void validarNombre(String nombre, Integer excluirId) {
        if (especialidadDAO.existePorNombre(nombre.trim(), excluirId)) {
            throw new ReglaNegocioException("Ya existe una especialidad con ese nombre.");
        }
    }
}
