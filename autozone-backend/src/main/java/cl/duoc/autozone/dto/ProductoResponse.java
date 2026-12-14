package cl.duoc.autozone.dto;

import cl.duoc.autozone.model.Producto;

import java.util.List;

public record ProductoResponse(
        Long id, String codigo, String nombre, String marca, String modelo, String version, String condicion,
        Integer anio, String transmision, String combustible, String kilometraje, String descripcion,
        Long precio, Integer stock, Integer stockCritico, boolean stockEnNivelCritico, String categoria,
        String imagen, String notaGaleria, List<ImagenInteriorDto> imagenesInterior) {

    public static ProductoResponse desde(Producto p) {
        List<ImagenInteriorDto> imagenes = p.getImagenesInterior() == null ? List.of()
                : p.getImagenesInterior().stream().map(i -> new ImagenInteriorDto(i.getSrc(), i.getAlt(), i.getEtiqueta())).toList();
        return new ProductoResponse(p.getId(), p.getCodigo(), p.getNombre(), p.getMarca(), p.getModelo(), p.getVersion(),
                p.getCondicion(), p.getAnio(), p.getTransmision(), p.getCombustible(), p.getKilometraje(), p.getDescripcion(),
                p.getPrecio(), p.getStock(), p.getStockCritico(), p.isStockEnNivelCritico(), p.getCategoria(),
                p.getImagen(), p.getNotaGaleria(), imagenes);
    }
}
