package cl.duoc.autozone.repository;

import cl.duoc.autozone.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    List<Producto> findByCategoriaIgnoreCaseOrderByIdAsc(String categoria);
    boolean existsByCodigoIgnoreCase(String codigo);
    boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);

    @Query("select p from Producto p where p.stock <= p.stockCritico order by p.stock asc")
    List<Producto> buscarConStockCritico();

    @Query("select distinct p.categoria from Producto p order by p.categoria")
    List<String> listarCategorias();
}
