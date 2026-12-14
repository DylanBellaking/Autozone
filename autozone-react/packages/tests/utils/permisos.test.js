import { describe, expect, it } from "vitest";
import { rutaInicialPorRol, tienePermiso, tieneRol } from "../../../src/utils/permisos";
import { adminPrueba, clientePrueba, vendedorPrueba } from "../support/datosPrueba";

describe("permisos por rol", () => {
    it("el Admin tiene todos los permisos", () => {
        for (const permiso of ["verPanel", "gestionarProductos", "gestionarUsuarios", "atenderSolicitudes", "eliminarSolicitudes", "verMiCuenta"]) {
            expect(tienePermiso(adminPrueba, permiso)).toBe(true);
        }
    });

    it("el Vendedor ve el panel y atiende solicitudes, pero no administra productos ni usuarios", () => {
        expect(tienePermiso(vendedorPrueba, "verPanel")).toBe(true);
        expect(tienePermiso(vendedorPrueba, "atenderSolicitudes")).toBe(true);
        expect(tienePermiso(vendedorPrueba, "gestionarProductos")).toBe(false);
        expect(tienePermiso(vendedorPrueba, "gestionarUsuarios")).toBe(false);
        expect(tienePermiso(vendedorPrueba, "eliminarSolicitudes")).toBe(false);
    });

    it("el Cliente solo ve su cuenta, y sin sesión no hay permisos", () => {
        expect(tienePermiso(clientePrueba, "verPanel")).toBe(false);
        expect(tienePermiso(clientePrueba, "verMiCuenta")).toBe(true);
        expect(tienePermiso(null, "verMiCuenta")).toBe(false);
        expect(tienePermiso(adminPrueba, "permisoInventado")).toBe(false);
    });

    it("tieneRol y la ruta inicial después del login", () => {
        expect(tieneRol(vendedorPrueba, ["Admin", "Vendedor"])).toBe(true);
        expect(tieneRol(clientePrueba, "Admin")).toBe(false);
        expect(rutaInicialPorRol(adminPrueba)).toBe("/admin");
        expect(rutaInicialPorRol(vendedorPrueba)).toBe("/admin");
        expect(rutaInicialPorRol(clientePrueba)).toBe("/");
    });
});
