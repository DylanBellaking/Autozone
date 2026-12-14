package cl.duoc.autozone.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Documentación Swagger / OpenAPI.
 * UI: http://localhost:8080/swagger-ui.html  —  JSON: http://localhost:8080/v3/api-docs
 * El botón "Authorize" permite pegar el JWT obtenido en POST /api/v1/auth/login.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI documentacion() {
        return new OpenAPI()
                .info(new Info()
                        .title("AUTOZONE API")
                        .version("1.0.0")
                        .description("API REST de la automotora AUTOZONE: catálogo de vehículos, usuarios con roles "
                                + "(Admin, Vendedor, Cliente), solicitudes de contacto y autenticación con JWT.\n\n"
                                + "**Cómo probar:** ejecuta `POST /api/v1/auth/login` con `admin@duoc.cl` / `123456`, copia "
                                + "`accessToken` y pégalo en **Authorize**.")
                        .contact(new Contact().name("Equipo AUTOZONE - Duoc UC")))
                .components(new Components().addSecuritySchemes("bearerAuth", new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                        .description("Token de acceso obtenido en /api/v1/auth/login")));
    }
}
