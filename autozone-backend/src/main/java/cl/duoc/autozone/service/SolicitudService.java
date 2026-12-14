package cl.duoc.autozone.service;

import cl.duoc.autozone.dto.SolicitudRequest;
import cl.duoc.autozone.dto.SolicitudResponse;
import cl.duoc.autozone.exception.RecursoNoEncontradoException;
import cl.duoc.autozone.exception.ReglaNegocioException;
import cl.duoc.autozone.model.EstadoSolicitud;
import cl.duoc.autozone.model.Producto;
import cl.duoc.autozone.model.Solicitud;
import cl.duoc.autozone.model.TipoSolicitud;
import cl.duoc.autozone.repository.ProductoRepository;
import cl.duoc.autozone.repository.SolicitudRepository;
import cl.duoc.autozone.repository.UsuarioRepository;
import cl.duoc.autozone.security.UsuarioAutenticado;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Solicitudes "Contacta al vendedor" y mensajes de contacto. Reglas de negocio:
 * - Una SOLICITUD debe indicar un vehículo existente y con stock disponible.
 * - Un mensaje de CONTACTO debe tener asunto.
 * - Si quien envía tiene sesión, la solicitud queda asociada a su cuenta ("Mis solicitudes").
 * - Toda solicitud nace "Pendiente"; un Admin o Vendedor la marca "Atendida" (queda registrado quién).
 */
@Service
public class SolicitudService {

    private final SolicitudRepository solicitudes;
    private final ProductoRepository productos;
    private final UsuarioRepository usuarios;

    public SolicitudService(SolicitudRepository solicitudes, ProductoRepository productos, UsuarioRepository usuarios) {
        this.solicitudes = solicitudes;
        this.productos = productos;
        this.usuarios = usuarios;
    }

    @Transactional
    public SolicitudResponse crear(SolicitudRequest datos, UsuarioAutenticado autor) {
        Solicitud s = new Solicitud();
        s.setTipo(datos.tipo());
        if (datos.tipo() == TipoSolicitud.SOLICITUD) {
            if (datos.productoId() == null) {
                throw new ReglaNegocioException(HttpStatus.BAD_REQUEST, "productoId", "Debes indicar el vehículo consultado.");
            }
            Producto producto = productos.findById(datos.productoId())
                    .orElseThrow(() -> new RecursoNoEncontradoException("El vehículo consultado no existe."));
            if (producto.getStock() <= 0) {
                throw new ReglaNegocioException(HttpStatus.CONFLICT, "productoId", "El vehículo no tiene stock disponible.");
            }
            s.setProducto(producto);
            s.setVehiculo(((producto.getAnio() == null ? "" : producto.getAnio() + " ") + producto.getNombre()).trim());
        } else {
            if (datos.asunto() == null || datos.asunto().isBlank()) {
                throw new ReglaNegocioException(HttpStatus.BAD_REQUEST, "asunto", "El asunto es obligatorio.");
            }
            s.setAsunto(datos.asunto().trim());
        }
        s.setNombre(datos.nombre().trim());
        s.setCorreo(datos.correo().trim().toLowerCase());
        s.setTelefono(datos.telefono() == null || datos.telefono().isBlank() ? null : datos.telefono().trim());
        s.setMensaje(datos.mensaje().trim());
        s.setFinanciamiento(datos.tipo() == TipoSolicitud.SOLICITUD && datos.financiamiento());
        s.setEstado(EstadoSolicitud.PENDIENTE);
        if (autor != null) {
            usuarios.findById(autor.id()).ifPresent(s::setUsuario);
        }
        return SolicitudResponse.desde(solicitudes.save(s));
    }

    @Transactional(readOnly = true)
    public List<SolicitudResponse> listar(EstadoSolicitud estado) {
        List<Solicitud> lista = estado == null ? solicitudes.findAllByOrderByFechaDesc()
                : solicitudes.findByEstadoOrderByFechaDesc(estado);
        return lista.stream().map(SolicitudResponse::desde).toList();
    }

    @Transactional(readOnly = true)
    public List<SolicitudResponse> delUsuario(Long usuarioId) {
        return solicitudes.findByUsuarioIdOrderByFechaDesc(usuarioId).stream().map(SolicitudResponse::desde).toList();
    }

    @Transactional(readOnly = true)
    public SolicitudResponse obtener(Long id) {
        return SolicitudResponse.desde(buscar(id));
    }

    @Transactional
    public SolicitudResponse cambiarEstado(Long id, EstadoSolicitud estado, UsuarioAutenticado quien) {
        Solicitud s = buscar(id);
        s.setEstado(estado);
        s.setAtendidaPor(estado == EstadoSolicitud.ATENDIDA ? quien.correo() : null);
        return SolicitudResponse.desde(s);
    }

    @Transactional
    public void eliminar(Long id) {
        solicitudes.delete(buscar(id));
    }

    @Transactional(readOnly = true)
    public long pendientes() {
        return solicitudes.countByEstado(EstadoSolicitud.PENDIENTE);
    }

    private Solicitud buscar(Long id) {
        return solicitudes.findById(id).orElseThrow(() -> new RecursoNoEncontradoException("Solicitud no encontrada."));
    }
}
