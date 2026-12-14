package cl.duoc.autozone.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Vehículo nuevo (0 km) del catálogo de AUTOZONE.
 * El stock crítico indica desde qué cantidad el administrador debe reponer.
 */
@Entity
@Table(name = "productos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 10)
    private String codigo;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(length = 50)
    private String marca;

    @Column(length = 50)
    private String modelo;

    @Column(length = 60)
    private String version;

    @Column(length = 20)
    private String condicion;

    private Integer anio;

    @Column(length = 30)
    private String transmision;

    @Column(length = 30)
    private String combustible;

    @Column(length = 20)
    private String kilometraje;

    @Column(length = 500)
    private String descripcion;

    @Column(nullable = false)
    private Long precio;

    @Column(nullable = false)
    private Integer stock;

    @Column(nullable = false)
    private Integer stockCritico;

    @Column(nullable = false, length = 30)
    private String categoria;

    @Column(length = 300)
    private String imagen;

    @Column(length = 300)
    private String notaGaleria;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "producto_imagenes_interior", joinColumns = @JoinColumn(name = "producto_id"))
    @OrderColumn(name = "orden")
    @Builder.Default
    private List<ImagenInterior> imagenesInterior = new ArrayList<>();

    /** Regla de negocio: el stock está en nivel crítico cuando es menor o igual al stock crítico. */
    public boolean isStockEnNivelCritico() {
        return stock != null && stockCritico != null && stock <= stockCritico;
    }
}
