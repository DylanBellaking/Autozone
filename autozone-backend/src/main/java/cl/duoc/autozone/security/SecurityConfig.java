package cl.duoc.autozone.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Configuración de seguridad:
 * - API sin estado (STATELESS): no hay sesión en el servidor, cada petición trae su JWT.
 * - CSRF desactivado para la API porque no se usan cookies para autenticar las peticiones de datos
 *   (la cookie del refresh token es SameSite=Strict y solo viaja a /api/v1/auth).
 * - Reglas de acceso por rol para cada grupo de endpoints.
 */
@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final FiltroJwt filtroJwt;
    private final ObjectMapper objectMapper;

    @Value("${autozone.cors.origenes:http://localhost:5173}")
    private String origenesPermitidos;

    public SecurityConfig(FiltroJwt filtroJwt, ObjectMapper objectMapper) {
        this.filtroJwt = filtroJwt;
        this.objectMapper = objectMapper;
    }

    @Bean
    public SecurityFilterChain cadenaSeguridad(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(configuracionCors()))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Documentación y estado del servicio
                        .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**", "/actuator/health").permitAll()
                        // Autenticación (login, registro, renovar token, cerrar sesión)
                        .requestMatchers("/api/v1/auth/login", "/api/v1/auth/registro", "/api/v1/auth/refresh", "/api/v1/auth/logout").permitAll()
                        // Catálogo público (lectura)
                        .requestMatchers(HttpMethod.GET, "/api/v1/productos", "/api/v1/productos/categorias", "/api/v1/productos/{id}").permitAll()
                        // Cualquier visitante puede pedir que lo contacten
                        .requestMatchers(HttpMethod.POST, "/api/v1/solicitudes").permitAll()
                        // Clientes con sesión: ver sus propias solicitudes
                        .requestMatchers(HttpMethod.GET, "/api/v1/solicitudes/mias").authenticated()
                        // Gestión de solicitudes: administradores y vendedores
                        .requestMatchers(HttpMethod.GET, "/api/v1/solicitudes/**", "/api/v1/productos/stock-critico").hasAnyRole("ADMIN", "VENDEDOR")
                        .requestMatchers(HttpMethod.PATCH, "/api/v1/solicitudes/*/estado").hasAnyRole("ADMIN", "VENDEDOR")
                        .requestMatchers(HttpMethod.GET, "/api/v1/admin/resumen").hasAnyRole("ADMIN", "VENDEDOR")
                        // Mantención de productos, usuarios y borrado de solicitudes: solo administradores
                        .requestMatchers("/api/v1/productos/**", "/api/v1/usuarios/**", "/api/v1/solicitudes/**").hasRole("ADMIN")
                        .anyRequest().authenticated())
                .exceptionHandling(e -> e
                        // 401: no hay token o es inválido / expiró
                        .authenticationEntryPoint((request, response, ex) -> {
                            boolean expirado = request.getAttribute(FiltroJwt.ATRIBUTO_TOKEN_EXPIRADO) != null;
                            if (expirado) response.setHeader("X-Token-Expirado", "true");
                            escribirError(response, 401, "Unauthorized",
                                    expirado ? "Tu sesión expiró. Vuelve a iniciar sesión." : "Debes iniciar sesión para acceder a este recurso.");
                        })
                        // 403: hay token, pero el rol no tiene permiso
                        .accessDeniedHandler((request, response, ex) ->
                                escribirError(response, 403, "Forbidden", "No tienes permisos para realizar esta acción.")))
                .addFilterBefore(filtroJwt, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    private void escribirError(jakarta.servlet.http.HttpServletResponse response, int estado, String error, String mensaje)
            throws java.io.IOException {
        response.setStatus(estado);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        Map<String, Object> cuerpo = new LinkedHashMap<>();
        cuerpo.put("fecha", LocalDateTime.now().toString());
        cuerpo.put("estado", estado);
        cuerpo.put("error", error);
        cuerpo.put("mensaje", mensaje);
        cuerpo.put("errores", Map.of());
        objectMapper.writeValue(response.getOutputStream(), cuerpo);
    }

    /** CORS: solo los orígenes configurados (el frontend) pueden llamar a la API, enviando cookies. */
    @Bean
    public CorsConfigurationSource configuracionCors() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.stream(origenesPermitidos.split(",")).map(String::trim).toList());
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setExposedHeaders(List.of("X-Token-Expirado"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource fuente = new UrlBasedCorsConfigurationSource();
        fuente.registerCorsConfiguration("/**", config);
        return fuente;
    }

    /** BCrypt: hash lento con "sal" aleatoria, recomendado para contraseñas. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
