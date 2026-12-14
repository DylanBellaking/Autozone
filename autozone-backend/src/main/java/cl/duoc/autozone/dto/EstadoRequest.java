package cl.duoc.autozone.dto;

import cl.duoc.autozone.model.EstadoSolicitud;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

public record EstadoRequest(@Schema(example = "Atendida") @NotNull(message = "El estado es obligatorio") EstadoSolicitud estado) {
}
