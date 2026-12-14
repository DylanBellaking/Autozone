package cl.duoc.autozone.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/** Estado de atención de una solicitud. Viaja como "Pendiente" / "Atendida" (igual que en el frontend). */
public enum EstadoSolicitud {
    PENDIENTE("Pendiente"),
    ATENDIDA("Atendida");

    private final String etiqueta;

    EstadoSolicitud(String etiqueta) {
        this.etiqueta = etiqueta;
    }

    @JsonValue
    public String getEtiqueta() {
        return etiqueta;
    }

    @JsonCreator
    public static EstadoSolicitud desdeTexto(String texto) {
        for (EstadoSolicitud e : values()) {
            if (e.etiqueta.equalsIgnoreCase(texto) || e.name().equalsIgnoreCase(texto)) return e;
        }
        throw new IllegalArgumentException("Estado no válido: " + texto);
    }
}
