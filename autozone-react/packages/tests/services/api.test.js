import { describe, expect, it, vi } from "vitest";
import { ApiError, authApi, establecerToken, obtenerToken, productosApi, renovarSesion, solicitar, usuariosApi } from "../../../src/services/api";
import { conSesionGuardada, db } from "../support/apiFalsa";

describe("services/api.js (cliente de la API REST)", () => {
    it("GET público: lista los productos", async () => {
        const productos = await productosApi.listar();
        expect(productos).toHaveLength(4);
        expect(fetch).toHaveBeenCalledWith("/api/v1/productos", expect.objectContaining({ method: "GET", credentials: "include" }));
    });

    it("envía el JWT en el encabezado Authorization cuando hay sesión", async () => {
        establecerToken("token-1");
        await usuariosApi.listar();
        const [, opciones] = fetch.mock.calls.at(-1);
        expect(opciones.headers.Authorization).toBe("Bearer token-1");
    });

    it("convierte los errores del backend en ApiError con mensaje, estado y errores por campo", async () => {
        const error = await authApi.registro({ nombre: "X", correo: "admin@duoc.cl", contrasena: "1234" }).catch((e) => e);
        expect(error).toBeInstanceOf(ApiError);
        expect(error.estado).toBe(409);
        expect(error.errores.correo).toBe("Ya existe una cuenta con ese correo.");
    });

    it("sin token, una ruta protegida responde 401", async () => {
        await expect(usuariosApi.listar()).rejects.toMatchObject({ estado: 401 });
    });

    it("si el JWT venció, renueva con la cookie y repite la petición (una sola vez)", async () => {
        conSesionGuardada("admin@duoc.cl");
        establecerToken("token-vencido");
        const usuarios = await usuariosApi.listar();
        expect(usuarios).toHaveLength(1);
        expect(obtenerToken()).toBe("token-1");
        expect(db.llamadas.map((l) => l.ruta)).toEqual(["/usuarios", "/auth/refresh", "/usuarios"]);
    });

    it("varias renovaciones simultáneas usan UNA sola llamada a /auth/refresh", async () => {
        conSesionGuardada("admin@duoc.cl");
        await Promise.all([renovarSesion(), renovarSesion(), renovarSesion()]);
        expect(db.llamadas.filter((l) => l.ruta === "/auth/refresh")).toHaveLength(1);
    });

    it("informa un error claro si no hay conexión con el servidor", async () => {
        fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
        await expect(solicitar("/productos")).rejects.toThrow("No se pudo conectar con el servidor");
    });

    it("las respuestas 204 (eliminar) devuelven null", async () => {
        establecerToken("token-1");
        await expect(productosApi.eliminar(2)).resolves.toBeNull();
        expect(db.productos).toHaveLength(3);
        vi.restoreAllMocks();
    });
});
