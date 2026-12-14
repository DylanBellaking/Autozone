package cl.duoc.autozone.model;

import com.fasterxml.jackson.annotation.JsonCreator;

/**
 * SOLICITUD: "Contacta al vendedor" desde la ficha de un vehículo.
 * CONTACTO: mensaje enviado desde la página Contacto.
 * Acepta "solicitud" o "SOLICITUD" en el JSON.
 */
public enum TipoSolicitud {
    SOLICITUD, CONTACTO;

    @JsonCreator
    public static TipoSolicitud desdeTexto(String texto) {
        return texto == null ? null : TipoSolicitud.valueOf(texto.trim().toUpperCase());
    }
}
