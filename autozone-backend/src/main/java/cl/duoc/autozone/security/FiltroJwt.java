package cl.duoc.autozone.security;

import cl.duoc.autozone.model.Rol;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/**
 * Se ejecuta una vez en cada petición:
 * 1. Lee el encabezado "Authorization: Bearer <token>".
 * 2. Verifica el JWT (firma + expiración).
 * 3. Si es válido, registra al usuario y su rol en el SecurityContext,
 *    así las reglas de SecurityConfig y @PreAuthorize pueden decidir si deja pasar.
 * Si el token expiró, marca la petición para que la respuesta 401 lo indique (el frontend lo renueva).
 */
@Component
public class FiltroJwt extends OncePerRequestFilter {

    public static final String ATRIBUTO_TOKEN_EXPIRADO = "autozone.tokenExpirado";

    private final JwtService jwtService;

    public FiltroJwt(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response,
                                    @NonNull FilterChain chain) throws ServletException, IOException {
        String encabezado = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (encabezado != null && encabezado.startsWith("Bearer ")) {
            String token = encabezado.substring(7);
            try {
                Claims claims = jwtService.validar(token);
                Rol rol = Rol.valueOf(claims.get("rol", String.class));
                UsuarioAutenticado usuario = new UsuarioAutenticado(
                        claims.get("uid", Long.class), claims.getSubject(), claims.get("nombre", String.class), rol);
                var autenticacion = new UsernamePasswordAuthenticationToken(
                        usuario, null, List.of(new SimpleGrantedAuthority(rol.autoridad())));
                SecurityContextHolder.getContext().setAuthentication(autenticacion);
            } catch (ExpiredJwtException e) {
                request.setAttribute(ATRIBUTO_TOKEN_EXPIRADO, true);
            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}
