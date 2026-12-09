package pe.essalud.citas.modelo;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Capa de modelo: solicitud en lista de espera por especialidad. */
@Entity
@Table(name = "lista_espera")
@Getter
@Setter
@NoArgsConstructor
public class ListaEspera {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idSolicitud;
    private LocalDateTime fechaSolicitud;
    @JdbcTypeCode(SqlTypes.TINYINT)
    private Integer prioridad;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoListaEspera estado;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_asegurado")
    private Asegurado asegurado;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_especialidad")
    private Especialidad especialidad;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_cita")
    private Cita cita;
}
