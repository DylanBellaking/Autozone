import { fireEvent, screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Registro from "../../../src/pages/Registro";
import Login from "../../../src/pages/Login";
import { db } from "../support/apiFalsa";
import { renderizar } from "../support/renderizar";

function renderRegistro() {
    return renderizar(
        <Routes>
            <Route path="/registro" element={<Registro />} />
            <Route path="/login" element={<Login />} />
        </Routes>,
        { ruta: "/registro" }
    );
}

function completar(datos) {
    const etiquetas = { nombre: "Nombre completo", correo: "Correo electrónico", telefono: "Teléfono", contrasena: "Contraseña", confirmacion: "Confirmar contraseña" };
    for (const [campo, valor] of Object.entries(datos)) {
        fireEvent.change(screen.getByLabelText(etiquetas[campo]), { target: { value: valor } });
    }
}

const valido = { nombre: "Ana Pérez", correo: "ana@gmail.com", telefono: "+56 9 1234 5678", contrasena: "123456", confirmacion: "123456" };

describe("Página Registro", () => {
    it("muestra un mensaje de error por cada campo vacío", () => {
        renderRegistro();
        fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
        expect(screen.getAllByRole("alert")).toHaveLength(5);
    });

    it("avisa cuando las contraseñas no coinciden", () => {
        renderRegistro();
        completar({ ...valido, confirmacion: "654321" });
        fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
        expect(screen.getByText("Las contraseñas no coinciden.")).toBeInTheDocument();
    });

    it("con datos válidos lo registra en la API y lleva al login con un mensaje", async () => {
        renderRegistro();
        completar(valido);
        fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
        expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeInTheDocument();
        expect(screen.getByRole("status")).toHaveTextContent("¡Cuenta creada correctamente!");
        expect(db.usuarios.find((u) => u.correo === "ana@gmail.com")).toMatchObject({ tipoUsuario: "Cliente" });
        // La confirmación de contraseña no se envía al backend
        expect(db.llamadas[0].cuerpo).not.toHaveProperty("confirmacion");
    });

    it("muestra bajo el campo el error 409 del backend si el correo ya existe", async () => {
        renderRegistro();
        completar({ ...valido, correo: "admin@duoc.cl" });
        fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
        expect(await screen.findByText("Ya existe una cuenta con ese correo.")).toBeInTheDocument();
    });
});
