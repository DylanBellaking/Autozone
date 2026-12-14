package cl.duoc.autozone.repository;

import cl.duoc.autozone.model.EstadoSolicitud;
import cl.duoc.autozone.model.Solicitud;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SolicitudRepository extends JpaRepository<Solicitud, Long> {
    List<Solicitud> findAllByOrderByFechaDesc();
    List<Solicitud> findByEstadoOrderByFechaDesc(EstadoSolicitud estado);
    List<Solicitud> findByUsuarioIdOrderByFechaDesc(Long usuarioId);
    long countByEstado(EstadoSolicitud estado);

    /** Al borrar un producto, sus solicitudes se conservan pero quedan sin vehículo asociado. */
    @Modifying
    @Query("update Solicitud s set s.producto = null where s.producto.id = :productoId")
    void desvincularProducto(@Param("productoId") Long productoId);

    /** Al borrar un usuario, sus solicitudes se conservan como si fueran de un visitante. */
    @Modifying
    @Query("update Solicitud s set s.usuario = null where s.usuario.id = :usuarioId")
    void desvincularUsuario(@Param("usuarioId") Long usuarioId);
}
