package cl.duoc.autozone.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

/** Datos para crear o actualizar un vehículo (solo Admin). */
@Schema(description = "Creación / edición de vehículos")
public record ProductoRequest(
        @Schema(example = "A005") @NotBlank(message = "El código es obligatorio") @Size(min = 3, max = 10, message = "El código debe tener entre 3 y 10 caracteres") String codigo,
        @Schema(example = "Kia Sportage") @NotBlank(message = "El nombre es obligatorio") @Size(max = 100) String nombre,
        @Schema(example = "KIA") @Size(max = 50) String marca,
        @Schema(example = "Sportage") @Size(max = 50) String modelo,
        @Schema(example = "2.0 GSL AUT") @Size(max = 60) String version,
        @Schema(example = "2026") @Min(1990) @Max(2100) Integer anio,
        @Schema(example = "Automática") @Size(max = 30) String transmision,
        @Schema(example = "Bencina") @Size(max = 30) String combustible,
        @Size(max = 500, message = "La descripción no puede superar 500 caracteres") String descripcion,
        @Schema(example = "24990000") @NotNull(message = "El precio es obligatorio") @PositiveOrZero(message = "El precio no puede ser negativo") Long precio,
        @Schema(example = "4") @NotNull(message = "El stock es obligatorio") @PositiveOrZero(message = "El stock no puede ser negativo") Integer stock,
        @Schema(example = "1") @NotNull(message = "El stock crítico es obligatorio") @PositiveOrZero(message = "El stock crítico no puede ser negativo") Integer stockCritico,
        @Schema(example = "SUV") @NotBlank(message = "La categoría es obligatoria") @Size(max = 30) String categoria,
        @Schema(example = "/img/auto1.jpg") @Size(max = 300) String imagen,
        @Size(max = 300) String notaGaleria,
        List<@Valid ImagenInteriorDto> imagenesInterior) {
}
