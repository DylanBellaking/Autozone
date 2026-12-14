package cl.duoc.autozone.controller;

import cl.duoc.autozone.dto.ProductoRequest;
import cl.duoc.autozone.dto.ProductoResponse;
import cl.duoc.autozone.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** CRUD de vehículos. Lectura pública; crear/editar/eliminar solo Admin. */
@RestController
@RequestMapping("/api/v1/productos")
@Tag(name = "Productos", description = "Catálogo de vehículos nuevos (CRUD)")
public class ProductoController {

    private final ProductoService servicio;

    public ProductoController(ProductoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    @Operation(summary = "Listar vehículos", description = "Público. Filtro opcional por categoría (Sedán, SUV, Híbrido...).")
    public List<ProductoResponse> listar(@Parameter(example = "Sedán") @RequestParam(required = false) String categoria) {
        return servicio.listar(categoria);
    }

    @GetMapping("/categorias")
    @Operation(summary = "Listar categorías existentes", description = "Público.")
    public List<String> categorias() {
        return servicio.categorias();
    }

    @GetMapping("/stock-critico")
    @PreAuthorize("hasAnyRole('ADMIN','VENDEDOR')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Vehículos con stock crítico", description = "Admin y Vendedor. Stock menor o igual al stock crítico.")
    public List<ProductoResponse> stockCritico() {
        return servicio.stockCritico();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener un vehículo", description = "Público.")
    public ProductoResponse obtener(@PathVariable Long id) {
        return servicio.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Crear vehículo", description = "Solo Admin.")
    public ProductoResponse crear(@Valid @RequestBody ProductoRequest datos) {
        return servicio.crear(datos);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Actualizar vehículo", description = "Solo Admin.")
    public ProductoResponse actualizar(@PathVariable Long id, @Valid @RequestBody ProductoRequest datos) {
        return servicio.actualizar(id, datos);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Eliminar vehículo", description = "Solo Admin. Las solicitudes asociadas se conservan.")
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
