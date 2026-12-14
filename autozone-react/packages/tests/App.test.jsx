import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../../src/App";
import { renderizar } from "./support/renderizar";
import { agregarUsuario, db } from "./support/apiFalsa";

const renderApp = (ruta = "/", sesion) => renderizar(<App />, { ruta, sesion });

describe("App (navegación con React Router)", () => {
    it("navega a otra página sin recargar al hacer clic en el menú", async () => {
        renderApp("/");
        expect(screen.getByRole("heading", { name: /Conduce tus/ })).toBeInTheDocument();
        // Se busca dentro del menú principal (el footer también tiene un enlace "Nosotros").
        fireEvent.click(within(screen.getByRole("navigation", { name: "Menú principal" })).getByRole("link", { name: "Nosotros" }));
        expect(await screen.findByRole("heading", { name: /Más que vender autos/ })).toBeInTheDocument();
    });

    it("protege /admin: sin sesión muestra el login", async () => {
        renderApp("/admin");
        expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
    });

    it("al recargar la página recupera la sesión con la cookie (refresh) y muestra el panel", async () => {
        renderApp("/admin", "admin@duoc.cl");
        expect(screen.getByRole("status")).toHaveTextContent("Cargando sesión...");
        expect(await screen.findByRole("heading", { name: "Panel de administración" })).toBeInTheDocument();
        expect(db.llamadas.some((l) => l.ruta === "/auth/refresh")).toBe(true);
    });

    it("cerrar sesión llama al backend y vuelve a mostrar 'Iniciar sesión'", async () => {
        renderApp("/admin", "admin@duoc.cl");
        await screen.findByRole("heading", { name: "Panel de administración" });
        fireEvent.click(screen.getAllByRole("button", { name: "Cerrar sesión" })[0]);
        expect(await screen.findByRole("link", { name: /Iniciar sesión/ })).toBeInTheDocument();
        expect(db.llamadas.some((l) => l.ruta === "/auth/logout")).toBe(true);
        expect(localStorage.getItem("sesionActivaAUTOZONE")).toBeNull();
    });

    it("un cliente que entra a /admin ve 'Acceso denegado'", async () => {
        agregarUsuario({ nombre: "Ana", correo: "ana@gmail.com", tipoUsuario: "Cliente" });
        renderApp("/admin", "ana@gmail.com");
        expect(await screen.findByRole("heading", { name: "Acceso denegado" })).toBeInTheDocument();
    });

    it("muestra la página 404 en una ruta que no existe", () => {
        renderApp("/no-existe");
        expect(screen.getByRole("heading", { name: "404" })).toBeInTheDocument();
    });
});
