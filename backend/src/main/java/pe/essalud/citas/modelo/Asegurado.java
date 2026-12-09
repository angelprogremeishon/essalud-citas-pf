package pe.essalud.citas.modelo;

import jakarta.persistence.*;
import java.time.LocalDate;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Capa de modelo: asegurado acreditado. */
@Entity
@Table(name = "asegurado")
@Getter
@Setter
@NoArgsConstructor
public class Asegurado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idAsegurado;
    private String tipoDocumento;
    private String numeroDocumento;
    private String nombres;
    private String apellidos;
    private LocalDate fechaNacimiento;
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 1)
    private String sexo;
    private String telefono;
    private String correo;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoAsegurado tipoAsegurado;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoAcreditacion estadoAcreditacion;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_centro")
    private CentroAsistencial centro;

    public boolean estaAcreditado() {
        return estadoAcreditacion == EstadoAcreditacion.VIGENTE;
    }

    public String nombreCompleto() {
        return nombres + " " + apellidos;
    }
}
