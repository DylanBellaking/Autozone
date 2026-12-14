package cl.duoc.autozone.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Solicitud de contacto de un cliente.
 * Puede venir de la ficha de un vehículo (tipo SOLICITUD) o de la página Contacto (tipo CONTACTO).
 * Si el cliente tenía sesión iniciada, queda asociada a su usuario.
 */
@Entity
@Table(name = "solicitudes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Solicitud {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoSolicitud tipo;

    @Column(nullable = false, length = 50)
    private String nombre;

    @Column(nullable = false, length = 100)
    private String correo;

    @Column(length = 20)
    private String telefono;

    @Column(length = 100)
    private String asunto;

    @Column(nullable = false, length = 1000)
    private String mensaje;

    private boolean financiamiento;

    /** Vehículo consultado (puede quedar en null si luego se elimina del catálogo). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "producto_id")
    private Producto producto;

    /** Copia del nombre del vehículo al momento de la solicitud (queda aunque se borre el producto). */
    @Column(length = 150)
    private String vehiculo;

    /** Cliente con sesión que envió la solicitud (null si fue un visitante). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoSolicitud estado;

    /** Usuario (admin o vendedor) que la marcó como atendida. */
    @Column(length = 100)
    private String atendidaPor;

    @Column(nullable = false)
    private LocalDateTime fecha;

    @PrePersist
    void alCrear() {
        if (fecha == null) fecha = LocalDateTime.now();
        if (estado == null) estado = EstadoSolicitud.PENDIENTE;
    }
}
