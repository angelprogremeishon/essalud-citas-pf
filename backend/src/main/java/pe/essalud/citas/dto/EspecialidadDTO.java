package pe.essalud.citas.dto;

import pe.essalud.citas.modelo.Especialidad;

public record EspecialidadDTO(Integer idEspecialidad, String nombre, String descripcion, boolean activo) {

    public static EspecialidadDTO desde(Especialidad e) {
        return new EspecialidadDTO(e.getIdEspecialidad(), e.getNombre(), e.getDescripcion(), e.isActivo());
    }
}
