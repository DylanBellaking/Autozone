// =====================================================
// PERMISOS POR ROL (control de acceso en el frontend)
// =====================================================
// Un solo lugar define qué puede hacer cada rol. Los componentes NO preguntan
// "¿es Admin?", preguntan "¿tiene el permiso X?". Así, si cambia una regla, se cambia aquí.
//
// IMPORTANTE: esto mejora la experiencia (oculta lo que no corresponde), pero la seguridad
// real la impone el backend: aunque alguien modifique el JavaScript, la API responde 403.
export const ROLES = { ADMIN: "Admin", VENDEDOR: "Vendedor", CLIENTE: "Cliente" };

export const PERMISOS = {
    verPanel: [ROLES.ADMIN, ROLES.VENDEDOR],
    gestionarProductos: [ROLES.ADMIN],
    gestionarUsuarios: [ROLES.ADMIN],
    atenderSolicitudes: [ROLES.ADMIN, ROLES.VENDEDOR],
    eliminarSolicitudes: [ROLES.ADMIN],
    verMiCuenta: [ROLES.ADMIN, ROLES.VENDEDOR, ROLES.CLIENTE],
};

export function tienePermiso(usuario, permiso) {
    if (!usuario) return false;
    return (PERMISOS[permiso] || []).includes(usuario.tipoUsuario);
}

export function tieneRol(usuario, roles) {
    if (!usuario) return false;
    const lista = Array.isArray(roles) ? roles : [roles];
    return lista.includes(usuario.tipoUsuario);
}

// Página a la que va cada rol después de iniciar sesión.
export function rutaInicialPorRol(usuario) {
    return tienePermiso(usuario, "verPanel") ? "/admin" : "/";
}
