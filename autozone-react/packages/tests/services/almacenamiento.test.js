import { describe, expect, it } from "vitest";
import { CLAVES, guardar, guardarFavoritos, leer, obtenerContactoRecordado, obtenerFavoritos, recordarContacto } from "../../../src/services/almacenamiento";

// Desde la integración con el backend, en localStorage solo quedan preferencias del visitante.
describe("lectura segura de localStorage", () => {
    it("devuelve el valor por defecto si no existe o el JSON está dañado", () => {
        expect(leer("noExiste", [])).toEqual([]);
        localStorage.setItem(CLAVES.favoritos, "{dañado");
        expect(leer(CLAVES.favoritos, "porDefecto")).toBe("porDefecto");
        guardar(CLAVES.favoritos, [1]);
        expect(leer(CLAVES.favoritos, [])).toEqual([1]);
    });

    it("no guarda productos, usuarios ni tokens en el navegador", () => {
        expect(Object.keys(CLAVES)).toEqual(["contactoRecordado", "favoritos"]);
    });
});

describe("recordar mi información y favoritos", () => {
    it("recuerda los datos de contacto solo si el cliente lo pide", () => {
        const datos = { nombre: "Ana", correo: "ana@gmail.com", telefono: "912345678", mensaje: "no se guarda" };
        recordarContacto(datos, true);
        expect(obtenerContactoRecordado()).toEqual({ nombre: "Ana", correo: "ana@gmail.com", telefono: "912345678" });
        recordarContacto(datos, false);
        expect(obtenerContactoRecordado()).toBeNull();
    });

    it("guarda y lee la lista de favoritos", () => {
        expect(obtenerFavoritos()).toEqual([]);
        guardarFavoritos([1, 2]);
        expect(obtenerFavoritos()).toEqual([1, 2]);
    });
});
