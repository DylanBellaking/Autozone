package cl.duoc.autozone.service;

import cl.duoc.autozone.dto.AuthResponse;
import cl.duoc.autozone.dto.LoginRequest;
import cl.duoc.autozone.dto.RegistroRequest;
import cl.duoc.autozone.dto.UsuarioResponse;
import cl.duoc.autozone.exception.RecursoNoEncontradoException;
import cl.duoc.autozone.exception.ReglaNegocioException;
import cl.duoc.autozone.model.Rol;
import cl.duoc.autozone.model.Usuario;
import cl.duoc.autozone.repository.UsuarioRepository;
import cl.duoc.autozone.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Lógica de autenticación: registro de clientes, login, renovación y cierre de sesión.
 */
@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokens;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder passwordEncoder, JwtService jwtService,
                       RefreshTokenService refreshTokens) {
        this.usuarios = usuarios;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTokens = refreshTokens;
    }

    /** Resultado de login/refresh: la respuesta JSON y el refresh token para la cookie. */
    public record Sesion(AuthResponse respuesta, String refreshToken) {
    }

    /** Registro público: siempre crea un CLIENTE (nadie puede auto-asignarse Admin). */
    @Transactional
    public UsuarioResponse registrar(RegistroRequest datos) {
        String correo = datos.correo().trim().toLowerCase();
        if (usuarios.existsByCorreoIgnoreCase(correo)) {
            throw new ReglaNegocioException(HttpStatus.CONFLICT, "correo", "Ya existe una cuenta con ese correo.");
        }
        Usuario nuevo = Usuario.builder()
                .nombre(datos.nombre().trim())
                .correo(correo)
                .telefono(datos.telefono() == null ? null : datos.telefono().trim())
                .contrasena(passwordEncoder.encode(datos.contrasena()))
                .rol(Rol.CLIENTE)
                .build();
        return UsuarioResponse.desde(usuarios.save(nuevo));
    }

    @Transactional
    public Sesion login(LoginRequest datos) {
        Usuario usuario = usuarios.findByCorreoIgnoreCase(datos.correo().trim())
                .filter(u -> passwordEncoder.matches(datos.contrasena(), u.getContrasena()))
                // Mismo mensaje si el correo no existe o la clave es incorrecta (no revela qué correos existen).
                .orElseThrow(() -> new BadCredentialsException("Correo o contraseña incorrectos."));
        return crearSesion(refreshTokens.emitir(usuario));
    }

    /** Sin @Transactional propio: si se detecta reutilización, la revocación de sesiones no debe deshacerse. */
    public Sesion renovar(String refreshToken) {
        return crearSesion(refreshTokens.rotar(refreshToken));
    }

    public void cerrarSesion(String refreshToken) {
        refreshTokens.revocar(refreshToken);
    }

    @Transactional(readOnly = true)
    public UsuarioResponse perfil(Long usuarioId) {
        return usuarios.findById(usuarioId).map(UsuarioResponse::desde)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado."));
    }

    private Sesion crearSesion(RefreshTokenService.TokenEmitido emitido) {
        Usuario usuario = emitido.usuario();
        AuthResponse respuesta = new AuthResponse(jwtService.generarToken(usuario), "Bearer",
                jwtService.getSegundosVigencia(), UsuarioResponse.desde(usuario));
        return new Sesion(respuesta, emitido.valor());
    }
}
