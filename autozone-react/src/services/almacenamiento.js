// =====================================================
// SERVICIO DE ALMACENAMIENTO LOCAL (localStorage)
// =====================================================
// Desde la integración con el backend, los productos, usuarios, sesiones y solicitudes
// viven en la base de datos MySQL y se consultan por la API REST (services/api.js).
// En el navegador solo quedan preferencias que no son datos del negocio ni datos sensibles:
//   - favoritos (♥) del visitante
//   - "Recordar mi información" del formulario de contacto
export const CLAVES = {
    contactoRecordado: "contactoAUTOZONE",
    favoritos: "favoritosAUTOZONE",
};

// Lee una clave y la convierte de JSON a datos.
// Si no existe o el JSON está dañado, devuelve el valor por defecto (no rompe la página).
export function leer(clave, porDefecto) {
    try {
        const texto = localStorage.getItem(clave);
        return texto === null ? porDefecto : JSON.parse(texto);
    } catch {
        return porDefecto;
    }
}

export function guardar(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
}

// Devuelve { nombre, correo, telefono } guardados, o null si el cliente no pidió recordarlos.
export function obtenerContactoRecordado() {
    return leer(CLAVES.contactoRecordado, null);
}

export function recordarContacto(datos, recordar) {
    if (recordar) {
        guardar(CLAVES.contactoRecordado, { nombre: datos.nombre, correo: datos.correo, telefono: datos.telefono });
    } else {
        localStorage.removeItem(CLAVES.contactoRecordado);
    }
}

export function obtenerFavoritos() {
    const favoritos = leer(CLAVES.favoritos, []);
    return Array.isArray(favoritos) ? favoritos : [];
}

export function guardarFavoritos(favoritos) {
    guardar(CLAVES.favoritos, favoritos);
}
