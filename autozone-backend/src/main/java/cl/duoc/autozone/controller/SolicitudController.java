package cl.duoc.autozone.controller;

import cl.duoc.autozone.dto.EstadoRequest;
import cl.duoc.autozone.dto.SolicitudRequest;
import cl.duoc.autozone.dto.SolicitudResponse;
import cl.duoc.autozone.model.EstadoSolicitud;
import cl.duoc.autozone.security.UsuarioAutenticado;
import cl.duoc.autozone.service.SolicitudService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Solicitudes de contacto: cualquiera crea; Admin/Vendedor gestionan; Admin elimina. */
@RestController
@RequestMapping("/api/v1/solicitudes")
@Tag(name = "Solicitudes", description = "\"Contacta al vendedor\" y mensajes de contacto")
public class SolicitudController {

    private final SolicitudService servicio;

    public SolicitudController(SolicitudService servicio) {
        this.servicio = servicio;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Enviar solicitud o mensaje",
            description = "Público. Si se envía con JWT, la solicitud queda asociada al cliente.")
    public SolicitudResponse crear(@Valid @RequestBody SolicitudRequest datos,
                                   @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return servicio.crear(datos, usuario);
    }

    @GetMapping("/mias")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Mis solicitudes", description = "Cualquier usuario con sesión: lista solo las suyas.")
    public List<SolicitudResponse> mias(@AuthenticationPrincipal UsuarioAutenticado usuario) {
        return servicio.delUsuario(usuario.id());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','VENDEDOR')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Listar solicitudes", description = "Admin y Vendedor. Filtro opcional por estado (Pendiente / Atendida).")
    public List<SolicitudResponse> listar(@Parameter(example = "Pendiente") @RequestParam(required = false) EstadoSolicitud estado) {
        return servicio.listar(estado);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','VENDEDOR')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Obtener una solicitud", description = "Admin y Vendedor.")
    public SolicitudResponse obtener(@PathVariable Long id) {
        return servicio.obtener(id);
    }

    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasAnyRole('ADMIN','VENDEDOR')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Cambiar estado", description = "Admin y Vendedor. Marca la solicitud como Pendiente o Atendida.")
    public SolicitudResponse cambiarEstado(@PathVariable Long id, @Valid @RequestBody EstadoRequest datos,
                                           @AuthenticationPrincipal UsuarioAutenticado usuario) {
        return servicio.cambiarEstado(id, datos.estado(), usuario);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Eliminar solicitud", description = "Solo Admin.")
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
