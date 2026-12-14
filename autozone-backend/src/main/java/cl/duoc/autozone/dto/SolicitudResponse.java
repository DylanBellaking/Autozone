package cl.duoc.autozone.dto;

import cl.duoc.autozone.model.EstadoSolicitud;
import cl.duoc.autozone.model.Solicitud;
import cl.duoc.autozone.model.TipoSolicitud;

import java.time.LocalDateTime;

public record SolicitudResponse(
        Long id, String tipo, Long productoId, String vehiculo, String nombre, String correo, String telefono,
        String asunto, String mensaje, boolean financiamiento, EstadoSolicitud estado, String atendidaPor,
        LocalDateTime fecha) {

    public static SolicitudResponse desde(Solicitud s) {
        return new SolicitudResponse(s.getId(), s.getTipo() == TipoSolicitud.SOLICITUD ? "solicitud" : "contacto",
                s.getProducto() != null ? s.getProducto().getId() : null, s.getVehiculo(), s.getNombre(), s.getCorreo(),
                s.getTelefono(), s.getAsunto(), s.getMensaje(), s.isFinanciamiento(), s.getEstado(), s.getAtendidaPor(),
                s.getFecha());
    }
}
