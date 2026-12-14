package cl.duoc.autozone.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Foto de la galería de interiores de un vehículo (tabla producto_imagenes_interior). */
@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ImagenInterior {
    @Column(nullable = false, length = 300)
    private String src;
    @Column(length = 200)
    private String alt;
    @Column(length = 80)
    private String etiqueta;
}
