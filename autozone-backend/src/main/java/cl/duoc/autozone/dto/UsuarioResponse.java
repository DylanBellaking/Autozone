package cl.duoc.autozone.dto;

import cl.duoc.autozone.model.Rol;
import cl.duoc.autozone.model.Usuario;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

/** Datos públicos de un usuario (nunca incluye la contraseña). */
@Schema(description = "Usuario sin datos sensibles")
public record UsuarioResponse(
        Long id, String run, String nombre, String apellidos, String correo, String telefono,
        LocalDate fechaNacimiento,
        @Schema(example = "Admin", allowableValues = {"Admin", "Vendedor", "Cliente"}) Rol tipoUsuario,
        String region, String comuna, String direccion) {

    public static UsuarioResponse desde(Usuario u) {
        return new UsuarioResponse(u.getId(), u.getRun(), u.getNombre(), u.getApellidos(), u.getCorreo(),
                u.getTelefono(), u.getFechaNacimiento(), u.getRol(), u.getRegion(), u.getComuna(), u.getDireccion());
    }
}
