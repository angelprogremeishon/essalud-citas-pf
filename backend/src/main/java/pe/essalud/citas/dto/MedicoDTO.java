package pe.essalud.citas.dto;

import pe.essalud.citas.modelo.Medico;

public record MedicoDTO(Integer idMedico, String cmp, String rne, String nombres, String apellidos, boolean activo,
                        Integer idEspecialidad, String especialidad, Integer idCentro, String centro) {

    public static MedicoDTO desde(Medico m) {
        return new MedicoDTO(m.getIdMedico(), m.getCmp(), m.getRne(), m.getNombres(), m.getApellidos(), m.isActivo(),
                m.getEspecialidad().getIdEspecialidad(), m.getEspecialidad().getNombre(),
                m.getCentro().getIdCentro(), m.getCentro().getNombre());
    }
}
