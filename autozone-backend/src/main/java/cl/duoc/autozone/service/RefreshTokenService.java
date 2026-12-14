package cl.duoc.autozone.service;

import cl.duoc.autozone.model.RefreshToken;
import cl.duoc.autozone.model.Usuario;
import cl.duoc.autozone.repository.RefreshTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

/**
 * Maneja los refresh tokens (renovación de sesión):
 * - Son 64 bytes aleatorios (SecureRandom), no un JWT: no contienen datos.
 * - En la base de datos se guarda solo su hash SHA-256.
 * - ROTACIÓN: cada uso revoca el token y entrega uno nuevo.
 * - Si alguien reutiliza un token ya revocado (posible robo), se revocan TODAS las sesiones del usuario.
 */
@Service
public class RefreshTokenService {

    private static final SecureRandom ALEATORIO = new SecureRandom();

    private final RefreshTokenRepository repositorio;
    private final Duration vigencia;

    public RefreshTokenService(RefreshTokenRepository repositorio,
                               @Value("${autozone.jwt.refresh-dias:7}") long dias) {
        this.repositorio = repositorio;
        this.vigencia = Duration.ofDays(dias);
    }

    /** Resultado de emitir un token: el valor en claro (para la cookie) y el usuario dueño. */
    public record TokenEmitido(String valor, Usuario usuario) {
    }

    @Transactional
    public TokenEmitido emitir(Usuario usuario) {
        byte[] bytes = new byte[64];
        ALEATORIO.nextBytes(bytes);
        String valor = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        repositorio.save(RefreshToken.builder()
                .tokenHash(hash(valor))
                .usuario(usuario)
                .creadoEn(Instant.now())
                .expiraEn(Instant.now().plus(vigencia))
                .build());
        return new TokenEmitido(valor, usuario);
    }

    /** Valida el token recibido, lo revoca y entrega uno nuevo (rotación). */
    @Transactional(noRollbackFor = BadCredentialsException.class)
    public TokenEmitido rotar(String valor) {
        if (valor == null || valor.isBlank()) {
            throw new BadCredentialsException("No hay una sesión activa.");
        }
        RefreshToken token = repositorio.findByTokenHash(hash(valor))
                .orElseThrow(() -> new BadCredentialsException("La sesión no es válida. Inicia sesión nuevamente."));
        if (token.isRevocado()) {
            // Reutilización de un token ya usado: se cierra toda sesión del usuario por seguridad.
            repositorio.revocarTodosDelUsuario(token.getUsuario().getId());
            throw new BadCredentialsException("La sesión fue cerrada por seguridad. Inicia sesión nuevamente.");
        }
        if (!token.estaVigente()) {
            throw new BadCredentialsException("Tu sesión expiró. Inicia sesión nuevamente.");
        }
        token.setRevocado(true);
        return emitir(token.getUsuario());
    }

    @Transactional
    public void revocar(String valor) {
        if (valor == null || valor.isBlank()) return;
        repositorio.findByTokenHash(hash(valor)).ifPresent(t -> t.setRevocado(true));
    }

    @Transactional
    public void revocarTodos(Long usuarioId) {
        repositorio.revocarTodosDelUsuario(usuarioId);
    }

    public Duration getVigencia() {
        return vigencia;
    }

    /** Limpieza diaria de tokens vencidos o revocados. */
    @Scheduled(cron = "0 0 4 * * *")
    @Transactional
    public void limpiar() {
        repositorio.borrarVencidos(Instant.now());
    }

    static String hash(String valor) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(valor.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
