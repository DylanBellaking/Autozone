package cl.duoc.autozone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Punto de entrada del backend de AUTOZONE.
 * Levanta un servidor web (Tomcat embebido) con la API REST en /api/v1 (rutas versionadas).
 */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@EnableScheduling
public class AutozoneApplication {
    public static void main(String[] args) {
        SpringApplication.run(AutozoneApplication.class, args);
    }
}
