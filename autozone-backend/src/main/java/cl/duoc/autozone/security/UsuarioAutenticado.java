package cl.duoc.autozone.security;

import cl.duoc.autozone.model.Rol;

/** Datos del usuario que viajan en el JWT y quedan disponibles en el SecurityContext. */
public record UsuarioAutenticado(Long id, String correo, String nombre, Rol rol) {
}
