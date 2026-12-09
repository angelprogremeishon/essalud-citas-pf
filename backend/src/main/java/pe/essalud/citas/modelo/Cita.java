package pe.essalud.citas.modelo;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Capa de modelo: cita médica de un asegurado sobre un cupo. */
@Entity
@Table(name = "cita")
@Getter
@Setter
@NoArgsConstructor
public class Cita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idCita;
    private String codigo;
    private LocalDateTime fechaRegistro;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CanalCita canal;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoCita estado;
    private String observacion;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_asegurado")
    private Asegurado asegurado;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_cupo")
    private Cupo cupo;

    public boolean estaActiva() {
        return estado == EstadoCita.PROGRAMADA || estado == EstadoCita.REPROGRAMADA;
    }
}
