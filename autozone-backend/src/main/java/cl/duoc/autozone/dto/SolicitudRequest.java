package cl.duoc.autozone.dto;

import cl.duoc.autozone.model.TipoSolicitud;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

/**
 * Solicitud "Contacta al vendedor" (tipo SOLICITUD, requiere productoId)
 * o mensaje de la página Contacto (tipo CONTACTO, requiere asunto).
 */
@Schema(description = "Solicitud de contacto de un cliente")
public record SolicitudRequest(
        @Schema(example = "SOLICITUD") @NotNull(message = "El tipo es obligatorio") TipoSolicitud tipo,
        @Schema(example = "1") Long productoId,
        @Schema(example = "Ana Rojas") @NotBlank(message = "El nombre es obligatorio") @Size(max = 50) String nombre,
        @Schema(example = "ana@gmail.com") @NotBlank(message = "El correo es obligatorio") @Email(message = "Correo no válido") @Size(max = 100) String correo,
        @Schema(example = "+56 9 8765 4321") @Size(max = 20) String telefono,
        @Size(max = 100) String asunto,
        @Schema(example = "Hola, me interesa este vehículo.") @NotBlank(message = "El mensaje es obligatorio") @Size(max = 1000) String mensaje,
        boolean financiamiento) {
}
