package cl.duoc.autozone.dto;

import jakarta.validation.constraints.NotBlank;

public record ImagenInteriorDto(@NotBlank String src, String alt, String etiqueta) {
}
