package cl.duoc.autozone.exception;

import cl.duoc.autozone.dto.ErrorResponse;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Convierte las excepciones en respuestas JSON con un formato único (ErrorResponse).
 * Así el frontend siempre sabe dónde leer el mensaje de error.
 */
@RestControllerAdvice
public class ManejadorErrores {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> validacion(MethodArgumentNotValidException ex) {
        Map<String, String> errores = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(e -> errores.putIfAbsent(e.getField(), e.getDefaultMessage()));
        return responder(HttpStatus.BAD_REQUEST, "Revisa los datos ingresados.", errores);
    }

    @ExceptionHandler(ReglaNegocioException.class)
    public ResponseEntity<ErrorResponse> reglaNegocio(ReglaNegocioException ex) {
        Map<String, String> errores = ex.getCampo() == null ? Map.of() : Map.of(ex.getCampo(), ex.getMessage());
        return responder(ex.getEstado(), ex.getMessage(), errores);
    }

    @ExceptionHandler(RecursoNoEncontradoException.class)
    public ResponseEntity<ErrorResponse> noEncontrado(RecursoNoEncontradoException ex) {
        return responder(HttpStatus.NOT_FOUND, ex.getMessage(), Map.of());
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> credenciales(BadCredentialsException ex) {
        return responder(HttpStatus.UNAUTHORIZED, ex.getMessage(), Map.of());
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> accesoDenegado(AccessDeniedException ex) {
        return responder(HttpStatus.FORBIDDEN, "No tienes permisos para realizar esta acción.", Map.of());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ErrorResponse> jsonInvalido(Exception ex) {
        return responder(HttpStatus.BAD_REQUEST, "La solicitud tiene un formato no válido.", Map.of());
    }

    /** Choque con una restricción UNIQUE o FK de la base de datos (por ejemplo, dos altas simultáneas). */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> integridad(DataIntegrityViolationException ex) {
        return responder(HttpStatus.CONFLICT, "El registro entra en conflicto con datos existentes.", Map.of());
    }

    /**
     * La base de datos no responde (contenedor de MySQL detenido o reiniciando).
     * El backend NO se cae: responde 503 y, cuando MySQL vuelve, el pool de conexiones (HikariCP)
     * se reconecta solo.
     */
    @ExceptionHandler({CannotCreateTransactionException.class, DataAccessException.class})
    public ResponseEntity<ErrorResponse> baseDeDatosNoDisponible(Exception ex) {
        return responder(HttpStatus.SERVICE_UNAVAILABLE,
                "La base de datos no está disponible en este momento. Intenta nuevamente en unos minutos.", Map.of());
    }

    private ResponseEntity<ErrorResponse> responder(HttpStatus estado, String mensaje, Map<String, String> errores) {
        return ResponseEntity.status(estado)
                .body(new ErrorResponse(LocalDateTime.now(), estado.value(), estado.getReasonPhrase(), mensaje, errores));
    }
}
