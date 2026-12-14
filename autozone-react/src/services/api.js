// =====================================================
// CLIENTE DE LA API REST (backend Spring Boot)
// =====================================================
// Todas las llamadas al backend pasan por aquí. Este módulo:
//   1. Arma la URL (VITE_API_URL o "/api/v1", que Nginx/Vite redirigen al backend).
//   2. Agrega el encabezado "Authorization: Bearer <JWT>" si hay sesión.
//   3. Envía las cookies (credentials: "include") para que viaje el refresh token HttpOnly.
//   4. Si el backend responde 401 (token vencido), renueva el token UNA vez y repite la petición.
//   5. Convierte los errores del backend en un ApiError con { mensaje, estado, errores por campo }.
//
// SEGURIDAD: el access token (JWT) se guarda SOLO EN MEMORIA (variable de este módulo),
// nunca en localStorage. Así un script malicioso (XSS) no puede robarlo leyendo el almacenamiento.
// Al recargar la página se pierde, y se recupera llamando a /auth/refresh con la cookie HttpOnly.

export const URL_API = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/$/, "");

let tokenAcceso = null;
let alExpirarSesion = () => {};
let renovacionEnCurso = null;

export class ApiError extends Error {
    constructor(mensaje, estado, errores = {}) {
        super(mensaje);
        this.name = "ApiError";
        this.estado = estado;
        this.errores = errores;
    }
}

export function establecerToken(token) {
    tokenAcceso = token;
}

export function obtenerToken() {
    return tokenAcceso;
}

// AuthContext registra aquí qué hacer si la sesión ya no se puede renovar (cerrar sesión en la UI).
export function registrarAlExpirarSesion(funcion) {
    alExpirarSesion = funcion;
}

async function leerRespuesta(respuesta) {
    if (respuesta.status === 204) return null;
    const texto = await respuesta.text();
    if (!texto) return null;
    try {
        return JSON.parse(texto);
    } catch {
        return texto;
    }
}

async function enviar(ruta, { metodo = "GET", cuerpo } = {}) {
    const encabezados = { Accept: "application/json" };
    if (cuerpo !== undefined) encabezados["Content-Type"] = "application/json";
    if (tokenAcceso) encabezados.Authorization = `Bearer ${tokenAcceso}`;
    let respuesta;
    try {
        respuesta = await fetch(`${URL_API}${ruta}`, {
            method: metodo,
            headers: encabezados,
            body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
            credentials: "include",
        });
    } catch {
        throw new ApiError("No se pudo conectar con el servidor. Intenta nuevamente.", 0);
    }
    return respuesta;
}

// Renueva el access token con la cookie HttpOnly.
// "Single flight": si varias peticiones fallan a la vez, todas esperan la MISMA renovación
// (si no, el segundo intento usaría un refresh token ya rotado y el backend cerraría la sesión).
export function renovarSesion() {
    if (!renovacionEnCurso) {
        renovacionEnCurso = (async () => {
            const respuesta = await enviar("/auth/refresh", { metodo: "POST" });
            const datos = await leerRespuesta(respuesta);
            if (!respuesta.ok) {
                tokenAcceso = null;
                throw new ApiError(datos?.mensaje || "Tu sesión expiró.", respuesta.status);
            }
            tokenAcceso = datos.accessToken;
            return datos;
        })().finally(() => {
            renovacionEnCurso = null;
        });
    }
    return renovacionEnCurso;
}

export async function solicitar(ruta, opciones = {}) {
    let respuesta = await enviar(ruta, opciones);

    // 401 en una ruta protegida: el JWT venció → se renueva y se reintenta una sola vez.
    if (respuesta.status === 401 && tokenAcceso && !ruta.startsWith("/auth/")) {
        try {
            await renovarSesion();
            respuesta = await enviar(ruta, opciones);
        } catch {
            alExpirarSesion();
        }
    }

    const datos = await leerRespuesta(respuesta);
    if (!respuesta.ok) {
        throw new ApiError(datos?.mensaje || "Ocurrió un error inesperado.", respuesta.status, datos?.errores || {});
    }
    return datos;
}

// ---------- Endpoints agrupados por recurso ----------

export const authApi = {
    login: (correo, contrasena) => solicitar("/auth/login", { metodo: "POST", cuerpo: { correo, contrasena } }),
    registro: (datos) => solicitar("/auth/registro", { metodo: "POST", cuerpo: datos }),
    logout: () => solicitar("/auth/logout", { metodo: "POST" }),
    perfil: () => solicitar("/auth/me"),
};

export const productosApi = {
    listar: (categoria) => solicitar(`/productos${categoria ? `?categoria=${encodeURIComponent(categoria)}` : ""}`),
    obtener: (id) => solicitar(`/productos/${id}`),
    stockCritico: () => solicitar("/productos/stock-critico"),
    crear: (producto) => solicitar("/productos", { metodo: "POST", cuerpo: producto }),
    actualizar: (id, producto) => solicitar(`/productos/${id}`, { metodo: "PUT", cuerpo: producto }),
    eliminar: (id) => solicitar(`/productos/${id}`, { metodo: "DELETE" }),
};

export const usuariosApi = {
    listar: () => solicitar("/usuarios"),
    crear: (usuario) => solicitar("/usuarios", { metodo: "POST", cuerpo: usuario }),
    actualizar: (id, usuario) => solicitar(`/usuarios/${id}`, { metodo: "PUT", cuerpo: usuario }),
    eliminar: (id) => solicitar(`/usuarios/${id}`, { metodo: "DELETE" }),
};

export const solicitudesApi = {
    crear: (solicitud) => solicitar("/solicitudes", { metodo: "POST", cuerpo: solicitud }),
    listar: () => solicitar("/solicitudes"),
    mias: () => solicitar("/solicitudes/mias"),
    cambiarEstado: (id, estado) => solicitar(`/solicitudes/${id}/estado`, { metodo: "PATCH", cuerpo: { estado } }),
    eliminar: (id) => solicitar(`/solicitudes/${id}`, { metodo: "DELETE" }),
};

export const panelApi = {
    resumen: () => solicitar("/admin/resumen"),
};
