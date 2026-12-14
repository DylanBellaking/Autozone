// =====================================================
// API FALSA (MOCK del backend) para las pruebas
// =====================================================
// Las pruebas no levantan Spring Boot ni MySQL: se reemplaza window.fetch por esta función,
// que responde como el backend real (mismas rutas, mismos códigos 200/201/204/400/401/403/404/409
// y mismo formato de error { mensaje, errores }). Así se prueba services/api.js + los componentes.
import catalogo from "./catalogo";

export const db = {};

const ADMIN = { id: 1, run: "12.345.678-5", nombre: "Administrador", apellidos: "AUTOZONE", correo: "admin@duoc.cl", tipoUsuario: "Admin", telefono: null };

export function reiniciarApi() {
    db.productos = structuredClone(catalogo);
    db.usuarios = [{ ...ADMIN, contrasena: "123456" }];
    db.solicitudes = [];
    db.cookie = null;     // id del usuario dueño de la "cookie HttpOnly" del refresh token
    db.siguienteId = 100;
    db.llamadas = [];     // registro de peticiones (para revisar qué se envió)
}

export function agregarUsuario(datos) {
    const usuario = { id: db.siguienteId++, contrasena: "123456", ...datos };
    db.usuarios.push(usuario);
    return usuario;
}

export function agregarSolicitud(datos) {
    const s = { id: db.siguienteId++, estado: "Pendiente", fecha: new Date().toISOString(), ...datos };
    db.solicitudes.push(s);
    return s;
}

// Simula que el navegador ya tiene la cookie de sesión (por ejemplo, tras recargar la página).
export function conSesionGuardada(correo) {
    const usuario = db.usuarios.find((u) => u.correo === correo);
    db.cookie = usuario.id;
    localStorage.setItem("sesionActivaAUTOZONE", "1");
    return usuario;
}

// nunca se devuelve la contraseña
const publico = (usuario) => { const copia = { ...usuario }; delete copia.contrasena; return copia; };

function responder(estado, cuerpo) {
    const texto = cuerpo === undefined ? "" : JSON.stringify(cuerpo);
    return { ok: estado >= 200 && estado < 300, status: estado, text: async () => texto };
}
const error = (estado, mensaje, errores = {}) => responder(estado, { estado, mensaje, errores });

function sesion(usuario) {
    db.cookie = usuario.id;
    return responder(200, { accessToken: `token-${usuario.id}`, tipo: "Bearer", expiraEn: 900, usuario: publico(usuario) });
}

export async function fetchFalso(url, opciones = {}) {
    const metodo = opciones.method || "GET";
    const [ruta, consulta] = url.replace(/^.*\/api\/v1/, "").split("?");
    const cuerpo = opciones.body ? JSON.parse(opciones.body) : undefined;
    db.llamadas.push({ metodo, ruta, cuerpo });
    const token = opciones.headers?.Authorization?.replace("Bearer token-", "");
    const yo = db.usuarios.find((u) => String(u.id) === token) || null;
    const exigir = (...roles) => {
        if (!yo) return error(401, "Debes iniciar sesión para acceder a este recurso.");
        if (roles.length && !roles.includes(yo.tipoUsuario)) return error(403, "No tienes permisos para realizar esta acción.");
        return null;
    };
    const id = Number(ruta.split("/")[2]);

    // ---- Autenticación ----
    if (ruta === "/auth/login") {
        const u = db.usuarios.find((x) => x.correo === cuerpo.correo.toLowerCase() && x.contrasena === cuerpo.contrasena);
        return u ? sesion(u) : error(401, "Correo o contraseña incorrectos.");
    }
    if (ruta === "/auth/refresh") {
        const u = db.usuarios.find((x) => x.id === db.cookie);
        return u ? sesion(u) : error(401, "No hay una sesión activa.");
    }
    if (ruta === "/auth/logout") { db.cookie = null; return responder(204); }
    if (ruta === "/auth/registro") {
        if (db.usuarios.some((u) => u.correo === cuerpo.correo.toLowerCase())) {
            return error(409, "Ya existe una cuenta con ese correo.", { correo: "Ya existe una cuenta con ese correo." });
        }
        return responder(201, publico(agregarUsuario({ ...cuerpo, correo: cuerpo.correo.toLowerCase(), tipoUsuario: "Cliente" })));
    }

    // ---- Productos ----
    if (ruta.startsWith("/productos")) {
        if (metodo === "GET") {
            if (ruta === "/productos") {
                const categoria = new URLSearchParams(consulta).get("categoria");
                return responder(200, categoria ? db.productos.filter((p) => p.categoria === categoria) : db.productos);
            }
            const p = db.productos.find((x) => x.id === id);
            return p ? responder(200, p) : error(404, "Producto no encontrado.");
        }
        const denegado = exigir("Admin"); if (denegado) return denegado;
        if (metodo === "POST") {
            const nuevo = { ...cuerpo, id: db.siguienteId++, anio: 2026, imagenesInterior: [] };
            db.productos.push(nuevo);
            return responder(201, nuevo);
        }
        if (metodo === "PUT") {
            db.productos = db.productos.map((p) => (p.id === id ? { ...p, ...cuerpo, id } : p));
            return responder(200, db.productos.find((p) => p.id === id));
        }
        if (metodo === "DELETE") { db.productos = db.productos.filter((p) => p.id !== id); return responder(204); }
    }

    // ---- Usuarios (solo Admin) ----
    if (ruta.startsWith("/usuarios")) {
        const denegado = exigir("Admin"); if (denegado) return denegado;
        if (metodo === "GET") return responder(200, db.usuarios.map(publico));
        if (metodo === "POST") return responder(201, publico(agregarUsuario(cuerpo)));
        if (metodo === "PUT") {
            db.usuarios = db.usuarios.map((u) => (u.id === id ? { ...u, ...cuerpo, id } : u));
            return responder(200, publico(db.usuarios.find((u) => u.id === id)));
        }
        if (metodo === "DELETE") {
            if (id === yo.id) return error(400, "No puedes eliminar tu propia cuenta.");
            db.usuarios = db.usuarios.filter((u) => u.id !== id);
            return responder(204);
        }
    }

    // ---- Solicitudes ----
    if (ruta === "/solicitudes" && metodo === "POST") {
        const producto = db.productos.find((p) => p.id === cuerpo.productoId);
        return responder(201, agregarSolicitud({
            ...cuerpo, usuarioId: yo?.id ?? null, vehiculo: producto ? `${producto.anio} ${producto.nombre}` : undefined,
        }));
    }
    if (ruta === "/solicitudes/mias") {
        const denegado = exigir(); if (denegado) return denegado;
        return responder(200, db.solicitudes.filter((s) => s.usuarioId === yo.id));
    }
    if (ruta.startsWith("/solicitudes")) {
        const denegado = exigir("Admin", "Vendedor"); if (denegado) return denegado;
        if (metodo === "GET") return responder(200, db.solicitudes);
        if (metodo === "PATCH") {
            db.solicitudes = db.solicitudes.map((s) => (s.id === id ? { ...s, estado: cuerpo.estado } : s));
            return responder(200, db.solicitudes.find((s) => s.id === id));
        }
        if (metodo === "DELETE") { db.solicitudes = db.solicitudes.filter((s) => s.id !== id); return responder(204); }
    }

    if (ruta === "/admin/resumen") {
        const denegado = exigir("Admin", "Vendedor"); if (denegado) return denegado;
        return responder(200, {
            productos: db.productos.length, usuarios: db.usuarios.length,
            solicitudesPendientes: db.solicitudes.filter((s) => s.estado === "Pendiente").length,
            productosStockCritico: db.productos.filter((p) => p.stock <= p.stockCritico).length,
        });
    }
    return error(404, `Ruta no simulada: ${metodo} ${ruta}`);
}
