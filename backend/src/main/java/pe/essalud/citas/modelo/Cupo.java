package pe.essalud.citas.modelo;

import jakarta.persistence.*;
import java.time.LocalTime;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Capa de modelo: cupo de atención de una agenda. */
@Entity
@Table(name = "cupo")
@Getter
@Setter
@NoArgsConstructor
public class Cupo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idCupo;
    private LocalTime horaInicio;
    private LocalTime horaFin;
    private boolean esAdicional;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoCupo estado;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_agenda")
    private AgendaMedica agenda;

    public boolean estaLibre() {
        return estado == EstadoCupo.LIBRE;
    }
}
