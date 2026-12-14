package cl.duoc.autozone.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Roles del sistema.
 * - ADMIN: administra productos, usuarios y solicitudes.
 * - VENDEDOR: atiende las solicitudes de contacto de los clientes.
 * - CLIENTE: navega el catálogo y pide que un vendedor lo contacte.
 *
 * En el JSON viaja con la etiqueta que ya usaba el frontend ("Admin", "Vendedor", "Cliente").
 * En Spring Security se transforma en la autoridad ROLE_ADMIN, ROLE_VENDEDOR o ROLE_CLIENTE.
 */
public enum Rol {
    ADMIN("Admin"),
    VENDEDOR("Vendedor"),
    CLIENTE("Cliente");

    private final String etiqueta;

    Rol(String etiqueta) {
        this.etiqueta = etiqueta;
    }

    @JsonValue
    public String getEtiqueta() {
        return etiqueta;
    }

    public String autoridad() {
        return "ROLE_" + name();
    }

    @JsonCreator
    public static Rol desdeTexto(String texto) {
        if (texto == null) return null;
        for (Rol rol : values()) {
            if (rol.etiqueta.equalsIgnoreCase(texto) || rol.name().equalsIgnoreCase(texto)) {
                return rol;
            }
        }
        throw new IllegalArgumentException("Rol no válido: " + texto);
    }
}
