package cl.duoc.autozone.security;

import cl.duoc.autozone.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

/**
 * Genera y verifica los JWT de acceso.
 * - Firma HMAC-SHA256 con una clave secreta de al menos 256 bits (variable JWT_SECRET).
 * - Vida corta (15 minutos por defecto): si alguien roba el token, sirve por poco tiempo.
 * - Lleva en sus "claims" el id, el nombre y el rol del usuario.
 */
@Service
public class JwtService {

    public static final String EMISOR = "autozone-backend";

    private final SecretKey clave;
    private final long minutosVigencia;

    public JwtService(@Value("${autozone.jwt.secret}") String secreto,
                      @Value("${autozone.jwt.access-minutos:15}") long minutosVigencia) {
        byte[] bytes = secreto.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException("JWT_SECRET debe tener al menos 32 caracteres (256 bits)");
        }
        this.clave = Keys.hmacShaKeyFor(bytes);
        this.minutosVigencia = minutosVigencia;
    }

    public String generarToken(Usuario usuario) {
        Instant ahora = Instant.now();
        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(EMISOR)
                .subject(usuario.getCorreo())
                .claim("uid", usuario.getId())
                .claim("nombre", usuario.getNombre())
                .claim("rol", usuario.getRol().name())
                .issuedAt(Date.from(ahora))
                .expiration(Date.from(ahora.plusSeconds(getSegundosVigencia())))
                .signWith(clave, Jwts.SIG.HS256)
                .compact();
    }

    /**
     * Verifica firma, emisor y expiración. Si algo falla lanza JwtException.
     */
    public Claims validar(String token) throws JwtException {
        return Jwts.parser()
                .verifyWith(clave)
                .requireIssuer(EMISOR)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public long getSegundosVigencia() {
        return minutosVigencia * 60;
    }
}
