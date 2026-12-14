package cl.duoc.autozone.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/**
 * Token de renovación (refresh token).
 * Solo se guarda su HASH SHA-256: si alguien leyera la base de datos no podría usarlos.
 * Cada vez que se usa se revoca y se emite uno nuevo (rotación).
 */
@Entity
@Table(name = "refresh_tokens")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String tokenHash;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(nullable = false)
    private Instant expiraEn;

    private boolean revocado;

    @Column(nullable = false)
    private Instant creadoEn;

    public boolean estaVigente() {
        return !revocado && expiraEn.isAfter(Instant.now());
    }
}
