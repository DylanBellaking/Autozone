package cl.duoc.autozone.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Credenciales para iniciar sesión")
public record LoginRequest(
        @Schema(example = "admin@duoc.cl") @NotBlank(message = "El correo es obligatorio") @Email(message = "Correo no válido") String correo,
        @Schema(example = "123456") @NotBlank(message = "La contraseña es obligatoria") String contrasena) {
}
