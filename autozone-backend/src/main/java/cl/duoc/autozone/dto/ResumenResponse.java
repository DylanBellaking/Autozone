package cl.duoc.autozone.dto;

/** Contadores del panel de administración. */
public record ResumenResponse(long productos, long usuarios, long solicitudesPendientes, long productosStockCritico) {
}
