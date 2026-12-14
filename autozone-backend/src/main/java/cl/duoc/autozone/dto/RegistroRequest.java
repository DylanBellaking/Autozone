package cl.duoc.autozone.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

@Schema(description = "Datos para que un cliente cree su cuenta")
public record RegistroRequest(
        @Schema(example = "María Pérez") @NotBlank(message = "El nombre es obligatorio") @Size(max = 50) String nombre,
        @Schema(example = "maria@gmail.com") @NotBlank(message = "El correo es obligatorio") @Email(message = "Correo no válido") @Size(max = 100) String correo,
        @Schema(example = "+56 9 1234 5678") @Size(max = 20) String telefono,
        @Schema(example = "clave123") @NotBlank(message = "La contraseña es obligatoria") @Size(min = 4, max = 10, message = "La contraseña debe tener entre 4 y 10 caracteres") String contrasena) {
}
