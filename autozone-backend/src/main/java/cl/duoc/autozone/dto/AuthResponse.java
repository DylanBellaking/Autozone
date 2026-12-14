package cl.duoc.autozone.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Respuesta de login / refresh. El refresh token NO viaja aquí:
 * se envía en una cookie HttpOnly para que JavaScript no pueda leerlo.
 */
@Schema(description = "Token de acceso + datos públicos del usuario")
public record AuthResponse(
        @Schema(description = "JWT para el encabezado Authorization: Bearer ...") String accessToken,
        @Schema(example = "Bearer") String tipo,
        @Schema(description = "Segundos de vigencia del access token", example = "900") long expiraEn,
        UsuarioResponse usuario) {
}
