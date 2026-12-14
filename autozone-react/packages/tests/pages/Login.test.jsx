import { fireEvent, screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Login from "../../../src/pages/Login";
import { agregarUsuario, db } from "../support/apiFalsa";
import { renderizar } from "../support/renderizar";
import { obtenerToken } from "../../../src/services/api";

function renderLogin(state) {
    renderizar(
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<p>Panel de administración</p>} />
            <Route path="/mi-cuenta" element={<p>Mi cuenta</p>} />
            <Route path="/" element={<p>Inicio</p>} />
        </Routes>,
        { ruta: state ? { pathname: "/login", state } : "/login" }
    );
}

function ingresar(correo, contrasena) {
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: correo } });
    fireEvent.change(screen.getByLabelText("Contraseña"), { target: { value: contrasena } });
    fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
}

describe("Página Login", () => {
    it("valida los campos antes de llamar a la API", () => {
        renderLogin();
        ingresar("correo-malo", "");
        expect(screen.getByText(/Ingresa un correo válido/)).toBeInTheDocument();
        expect(screen.getByText("La contraseña es obligatoria.")).toBeInTheDocument();
        expect(fetch).not.toHaveBeenCalled();
    });

    it("muestra el error del backend si la contraseña no coincide (401)", async () => {
        renderLogin();
        ingresar("admin@duoc.cl", "equivocada");
        expect(await screen.findByText("Correo o contraseña incorrectos.")).toBeInTheDocument();
        expect(obtenerToken()).toBeNull();
    });

    it("el administrador inicia sesión, recibe el JWT y va al panel", async () => {
        renderLogin();
        ingresar("admin@duoc.cl", "123456");
        expect(await screen.findByText("Panel de administración")).toBeInTheDocument();
        expect(obtenerToken()).toBe("token-1");
        // En localStorage solo queda una marca, nunca el token ni los datos del usuario
        expect(localStorage.getItem("sesionActivaAUTOZONE")).toBe("1");
        expect(JSON.stringify(localStorage)).not.toContain("token-1");
        expect(db.llamadas[0]).toMatchObject({ ruta: "/auth/login", cuerpo: { correo: "admin@duoc.cl" } });
    });

    it("un cliente va al inicio", async () => {
        agregarUsuario({ nombre: "Ana", correo: "ana@gmail.com", tipoUsuario: "Cliente" });
        renderLogin();
        ingresar("ana@gmail.com", "123456");
        expect(await screen.findByText("Inicio")).toBeInTheDocument();
    });

    it("si venía de una página protegida, vuelve a ella después del login", async () => {
        agregarUsuario({ nombre: "Ana", correo: "ana@gmail.com", tipoUsuario: "Cliente" });
        renderLogin({ desde: "/mi-cuenta", permiso: "verMiCuenta" });
        ingresar("ana@gmail.com", "123456");
        expect(await screen.findByText("Mi cuenta")).toBeInTheDocument();
    });

    it("si venía del panel pero es Cliente, no lo manda a una página prohibida: va al inicio", async () => {
        agregarUsuario({ nombre: "Ana", correo: "ana@gmail.com", tipoUsuario: "Cliente" });
        renderLogin({ desde: "/admin", permiso: "verPanel" });
        ingresar("ana@gmail.com", "123456");
        expect(await screen.findByText("Inicio")).toBeInTheDocument();
    });

    it("permite pasar al formulario de recuperar contraseña", () => {
        renderLogin();
        fireEvent.click(screen.getByRole("button", { name: "¿Olvidaste tu contraseña?" }));
        fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "ana@gmail.com" } });
        fireEvent.click(screen.getByRole("button", { name: "Recuperar contraseña" }));
        expect(screen.getByRole("status")).toHaveTextContent("te enviaremos instrucciones");
    });
});
