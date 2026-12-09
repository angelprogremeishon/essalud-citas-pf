package pe.essalud.citas.modelo;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Capa de modelo: consultorio de un centro asistencial. */
@Entity
@Table(name = "consultorio")
@Getter
@Setter
@NoArgsConstructor
public class Consultorio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idConsultorio;
    private String numero;
    @JdbcTypeCode(SqlTypes.TINYINT)
    private Integer piso;
    private boolean activo;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_centro")
    private CentroAsistencial centro;
}
