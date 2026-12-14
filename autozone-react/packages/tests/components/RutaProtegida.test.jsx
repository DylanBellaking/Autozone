import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import RutaProtegida from "../../../src/components/RutaProtegida";
import { agregarUsuario } from "../support/apiFalsa";
import { renderizar } from "../support/renderizar";

function renderRuta(sesion) {
    return renderizar(
        <Routes>
            <Route path="/admin" element={<RutaProtegida permiso="verPanel"><p>Contenido privado</p></RutaProtegida>} />
            <Route path="/login" element={<p>Página de login</p>} />
            <Route path="/acceso-denegado" element={<p>Acceso denegado</p>} />
        </Routes>,
        { ruta: "/admin", sesion }
    );
}

describe("RutaProtegida", () => {
    it("sin sesión redirige al login", () => {
        renderRuta();
        expect(screen.getByText("Página de login")).toBeInTheDocument();
        expect(screen.queryByText("Contenido privado")).not.toBeInTheDocument();
    });

    it("mientras recupera la sesión muestra 'Cargando' (no expulsa al usuario al recargar)", async () => {
        renderRuta("admin@duoc.cl");
        expect(screen.getByRole("status")).toHaveTextContent("Cargando sesión...");
        expect(await screen.findByText("Contenido privado")).toBeInTheDocument();
    });

    it("un cliente no tiene el permiso: va a 'Acceso denegado'", async () => {
        agregarUsuario({ nombre: "Ana", correo: "ana@gmail.com", tipoUsuario: "Cliente" });
        renderRuta("ana@gmail.com");
        expect(await screen.findByText("Acceso denegado")).toBeInTheDocument();
    });

    it("un vendedor sí puede ver el panel", async () => {
        agregarUsuario({ nombre: "Valentina", correo: "vendedor@duoc.cl", tipoUsuario: "Vendedor" });
        renderRuta("vendedor@duoc.cl");
        expect(await screen.findByText("Contenido privado")).toBeInTheDocument();
    });
});
