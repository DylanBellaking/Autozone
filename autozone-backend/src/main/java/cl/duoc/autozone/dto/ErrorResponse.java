package cl.duoc.autozone.dto;

import java.time.LocalDateTime;
import java.util.Map;

/** Formato único de error de la API: el frontend muestra "mensaje" y, por campo, "errores". */
public record ErrorResponse(LocalDateTime fecha, int estado, String error, String mensaje, Map<String, String> errores) {
}
