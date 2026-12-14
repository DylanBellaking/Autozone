package cl.duoc.autozone.service;

import cl.duoc.autozone.dto.ProductoRequest;
import cl.duoc.autozone.dto.ProductoResponse;
import cl.duoc.autozone.exception.RecursoNoEncontradoException;
import cl.duoc.autozone.exception.ReglaNegocioException;
import cl.duoc.autozone.model.ImagenInterior;
import cl.duoc.autozone.model.Producto;
import cl.duoc.autozone.repository.ProductoRepository;
import cl.duoc.autozone.repository.SolicitudRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.ArrayList;
import java.util.List;

/**
 * Catálogo de vehículos. Reglas de negocio:
 * - El código es único (A001, A002, ...).
 * - Precio y stock no pueden ser negativos.
 * - El stock crítico no puede ser mayor que el stock al crear el producto.
 * - Si no se informa marca/modelo se obtienen del nombre ("Kia Sportage" → KIA / Sportage).
 * - Todos los vehículos son nuevos: condición "Nuevo" y 0 km.
 * - Al eliminar un vehículo, sus solicitudes se conservan (quedan sin vehículo asociado).
 */
@Service
public class ProductoService {

    private final ProductoRepository productos;
    private final SolicitudRepository solicitudes;

    public ProductoService(ProductoRepository productos, SolicitudRepository solicitudes) {
        this.productos = productos;
        this.solicitudes = solicitudes;
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar(String categoria) {
        List<Producto> lista = categoria == null || categoria.isBlank() || categoria.equalsIgnoreCase("Todas")
                ? productos.findAll(Sort.by("id"))
                : productos.findByCategoriaIgnoreCaseOrderByIdAsc(categoria);
        return lista.stream().map(ProductoResponse::desde).toList();
    }

    @Transactional(readOnly = true)
    public List<String> categorias() {
        return productos.listarCategorias();
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> stockCritico() {
        return productos.buscarConStockCritico().stream().map(ProductoResponse::desde).toList();
    }

    @Transactional(readOnly = true)
    public ProductoResponse obtener(Long id) {
        return ProductoResponse.desde(buscar(id));
    }

    @Transactional
    public ProductoResponse crear(ProductoRequest datos) {
        if (productos.existsByCodigoIgnoreCase(datos.codigo().trim())) {
            throw new ReglaNegocioException(HttpStatus.CONFLICT, "codigo", "Ya existe un producto con ese código.");
        }
        if (datos.stockCritico() > datos.stock()) {
            throw new ReglaNegocioException(HttpStatus.BAD_REQUEST, "stockCritico", "El stock crítico no puede ser mayor que el stock.");
        }
        Producto producto = new Producto();
        producto.setCondicion("Nuevo");
        producto.setKilometraje("0 km");
        copiar(datos, producto);
        return ProductoResponse.desde(productos.save(producto));
    }

    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest datos) {
        Producto producto = buscar(id);
        if (productos.existsByCodigoIgnoreCaseAndIdNot(datos.codigo().trim(), id)) {
            throw new ReglaNegocioException(HttpStatus.CONFLICT, "codigo", "Ya existe un producto con ese código.");
        }
        copiar(datos, producto);
        return ProductoResponse.desde(producto);
    }

    @Transactional
    public void eliminar(Long id) {
        Producto producto = buscar(id);
        solicitudes.desvincularProducto(id);
        productos.delete(producto);
    }

    private Producto buscar(Long id) {
        return productos.findById(id).orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado."));
    }

    private void copiar(ProductoRequest d, Producto p) {
        String nombre = d.nombre().trim();
        String[] partes = nombre.split("\\s+", 2);
        p.setCodigo(d.codigo().trim().toUpperCase());
        p.setNombre(nombre);
        p.setMarca(textoO(d.marca(), textoO(p.getMarca(), partes[0].toUpperCase())));
        p.setModelo(textoO(d.modelo(), textoO(p.getModelo(), partes.length > 1 ? partes[1] : partes[0])));
        p.setVersion(textoO(d.version(), p.getVersion()));
        p.setAnio(d.anio() != null ? d.anio() : (p.getAnio() != null ? p.getAnio() : Year.now().getValue()));
        p.setTransmision(textoO(d.transmision(), textoO(p.getTransmision(), "Automática")));
        p.setCombustible(textoO(d.combustible(), textoO(p.getCombustible(),
                "Eléctrico".equalsIgnoreCase(d.categoria()) ? "Eléctrico" : "Bencina")));
        p.setDescripcion(d.descripcion() == null ? null : d.descripcion().trim());
        p.setPrecio(d.precio());
        p.setStock(d.stock());
        p.setStockCritico(d.stockCritico());
        p.setCategoria(d.categoria().trim());
        p.setImagen(textoO(d.imagen(), null));
        if (d.notaGaleria() != null) p.setNotaGaleria(textoO(d.notaGaleria(), null));
        if (d.imagenesInterior() != null) {
            List<ImagenInterior> imagenes = new ArrayList<>();
            d.imagenesInterior().forEach(i -> imagenes.add(new ImagenInterior(i.src(), i.alt(), i.etiqueta())));
            p.getImagenesInterior().clear();
            p.getImagenesInterior().addAll(imagenes);
        }
    }

    private static String textoO(String texto, String porDefecto) {
        return texto == null || texto.isBlank() ? porDefecto : texto.trim();
    }
}
