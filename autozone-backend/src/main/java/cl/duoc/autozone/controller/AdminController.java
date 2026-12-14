package cl.duoc.autozone.controller;

import cl.duoc.autozone.dto.ResumenResponse;
import cl.duoc.autozone.repository.ProductoRepository;
import cl.duoc.autozone.repository.UsuarioRepository;
import cl.duoc.autozone.service.SolicitudService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
@Tag(name = "Panel", description = "Indicadores del panel de administración")
public class AdminController {

    private final ProductoRepository productos;
    private final UsuarioRepository usuarios;
    private final SolicitudService solicitudes;

    public AdminController(ProductoRepository productos, UsuarioRepository usuarios, SolicitudService solicitudes) {
        this.productos = productos;
        this.usuarios = usuarios;
        this.solicitudes = solicitudes;
    }

    @GetMapping("/resumen")
    @PreAuthorize("hasAnyRole('ADMIN','VENDEDOR')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Contadores del panel", description = "Admin y Vendedor.")
    public ResumenResponse resumen() {
        return new ResumenResponse(productos.count(), usuarios.count(), solicitudes.pendientes(),
                productos.buscarConStockCritico().size());
    }
}
