package cl.duoc.autozone.controller;

import cl.duoc.autozone.dto.AuthResponse;
import cl.duoc.autozone.dto.LoginRequest;
import cl.duoc.autozone.dto.RegistroRequest;
import cl.duoc.autozone.dto.UsuarioResponse;
import cl.duoc.autozone.security.UsuarioAutenticado;
import cl.duoc.autozone.service.AuthService;
import cl.duoc.autozone.service.RefreshTokenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

/**
 * Endpoints de autenticación.
 * El access token (JWT) va en el cuerpo de la respuesta y el frontend lo guarda en memoria.
 * El refresh token va en una cookie HttpOnly + SameSite=Strict limitada a /api/v1/auth:
 * JavaScript no puede leerla (protege contra XSS) y el navegador no la envía desde otros sitios (CSRF).
 */
@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticación", description = "Registro, login, renovación de token (refresh) y cierre de sesión")
public class AuthController {

    public static final String COOKIE_REFRESH = "autozone_refresh";

    private final AuthService authService;
    private final RefreshTokenService refreshTokenService;
    private final boolean cookieSegura;

    public AuthController(AuthService authService, RefreshTokenService refreshTokenService,
                          @Value("${autozone.cookie.segura:false}") boolean cookieSegura) {
        this.authService = authService;
        this.refreshTokenService = refreshTokenService;
        this.cookieSegura = cookieSegura;
    }

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registrar un cliente nuevo", description = "Crea una cuenta con rol Cliente. Responde 409 si el correo ya existe.")
    public UsuarioResponse registrar(@Valid @RequestBody RegistroRequest datos) {
        return authService.registrar(datos);
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión", description = "Devuelve un JWT de acceso (15 min) y deja el refresh token (7 días) en una cookie HttpOnly.")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest datos) {
        return responderConCookie(authService.login(datos));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar el token de acceso",
            description = "Usa la cookie del refresh token, la revoca y entrega un JWT nuevo + una cookie nueva (rotación). "
                    + "Es lo que usa el frontend al recargar la página para recuperar la sesión.")
    public ResponseEntity<AuthResponse> refresh(
            @Parameter(hidden = true) @CookieValue(name = COOKIE_REFRESH, required = false) String refreshToken) {
        return responderConCookie(authService.renovar(refreshToken));
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Cerrar sesión", description = "Revoca el refresh token y borra la cookie.")
    public ResponseEntity<Void> logout(
            @Parameter(hidden = true) @CookieValue(name = COOKIE_REFRESH, required = false) String refreshToken) {
        authService.cerrarSesion(refreshToken);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString()).build();
    }

    @GetMapping("/me")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Perfil del usuario con sesión", description = "Requiere el JWT en Authorization: Bearer ...")
    public UsuarioResponse me(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return authService.perfil(usuario.id());
    }

    private ResponseEntity<AuthResponse> responderConCookie(AuthService.Sesion sesion) {
        ResponseCookie cookie = cookie(sesion.refreshToken(), refreshTokenService.getVigencia());
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(sesion.respuesta());
    }

    private ResponseCookie cookie(String valor, Duration duracion) {
        return ResponseCookie.from(COOKIE_REFRESH, valor)
                .httpOnly(true)
                .secure(cookieSegura)
                .sameSite("Strict")
                .path("/api/v1/auth")
                .maxAge(duracion)
                .build();
    }
}
