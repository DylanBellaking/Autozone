package cl.duoc.autozone.dto;

import cl.duoc.autozone.model.Rol;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** Datos que envía el administrador para crear o editar un usuario. */
@Schema(description = "Creación / edición de usuarios (solo Admin)")
public record UsuarioRequest(
        @Schema(example = "12.345.678-5") @Size(max = 12) String run,
        @Schema(example = "Juan") @NotBlank(message = "El nombre es obligatorio") @Size(max = 50) String nombre,
        @Schema(example = "Soto") @Size(max = 100) String apellidos,
        @Schema(example = "juan@duoc.cl") @NotBlank(message = "El correo es obligatorio") @Email(message = "Correo no válido") @Size(max = 100) String correo,
        @Schema(description = "Opcional. Si se omite al crear, la contraseña inicial es 123456") @Size(min = 4, max = 10, message = "La contraseña debe tener entre 4 y 10 caracteres") String contrasena,
        @Size(max = 20) String telefono,
        @Past(message = "La fecha de nacimiento debe ser anterior a hoy") LocalDate fechaNacimiento,
        @Schema(example = "Vendedor") @NotNull(message = "El tipo de usuario es obligatorio") Rol tipoUsuario,
        @Size(max = 80) String region,
        @Size(max = 80) String comuna,
        @Size(max = 300) String direccion) {
}
