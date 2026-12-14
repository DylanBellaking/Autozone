package cl.duoc.autozone.exception;

import org.springframework.http.HttpStatus;

/** Se lanza cuando una operación viola una regla del negocio (responde 400, 409, etc.). */
public class ReglaNegocioException extends RuntimeException {
    private final HttpStatus estado;
    private final String campo;

    public ReglaNegocioException(String mensaje) {
        this(HttpStatus.BAD_REQUEST, null, mensaje);
    }

    public ReglaNegocioException(HttpStatus estado, String campo, String mensaje) {
        super(mensaje);
        this.estado = estado;
        this.campo = campo;
    }

    public HttpStatus getEstado() {
        return estado;
    }

    public String getCampo() {
        return campo;
    }
}
