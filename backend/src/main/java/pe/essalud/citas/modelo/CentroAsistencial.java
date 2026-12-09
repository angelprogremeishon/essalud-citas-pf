package pe.essalud.citas.modelo;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Capa de modelo: centro asistencial (red EsSalud). */
@Entity
@Table(name = "centro_asistencial")
@Getter
@Setter
@NoArgsConstructor
public class CentroAsistencial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idCentro;
    private String codigoRenipress;
    private String nombre;
    private String nivelAtencion;
    private String redAsistencial;
    private String direccion;
}
