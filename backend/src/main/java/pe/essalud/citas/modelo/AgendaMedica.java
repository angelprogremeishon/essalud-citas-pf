package pe.essalud.citas.modelo;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Capa de modelo: agenda de un médico para una fecha y turno. */
@Entity
@Table(name = "agenda_medica")
@Getter
@Setter
@NoArgsConstructor
public class AgendaMedica {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idAgenda;
    private LocalDate fecha;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TurnoAgenda turno;
    private LocalTime horaInicio;
    private LocalTime horaFin;
    @JdbcTypeCode(SqlTypes.TINYINT)
    private Integer minutosPorCupo;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoAgenda estado;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_medico")
    private Medico medico;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_consultorio")
    private Consultorio consultorio;
}
