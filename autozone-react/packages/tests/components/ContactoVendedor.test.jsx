import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ContactoVendedor from "../../../src/components/ContactoVendedor";
import { productoPrueba } from "../support/datosPrueba";
import { obtenerContactoRecordado } from "../../../src/services/almacenamiento";
import { agregarUsuario, db } from "../support/apiFalsa";
import { renderizar } from "../support/renderizar";

const renderContacto = (opciones, onCerrar = () => {}) =>
    renderizar(<ContactoVendedor producto={productoPrueba} onCerrar={onCerrar} />, opciones);

function completar() {
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Ana María" } });
    fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "ana@gmail.com" } });
    fireEvent.change(screen.getByLabelText("Teléfono de contacto"), { target: { value: "+56 9 1234 5678" } });
}

describe("ContactoVendedor", () => {
    it("parte con un mensaje ya escrito sobre el auto", () => {
        renderContacto();
        expect(screen.getByLabelText("Mensaje")).toHaveValue("Hola, me interesa el 2026 BMW Serie 3 320i 2.0 AUT nuevo ($28.990.000). ¿Me pueden contactar?");
    });

    it("no envía si faltan los datos y valida en tiempo real", () => {
        renderContacto();
        fireEvent.click(screen.getByRole("button", { name: "Contacta al vendedor" }));
        expect(screen.getAllByRole("alert")).toHaveLength(3);
        fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Ana María" } });
        expect(screen.getAllByRole("alert")).toHaveLength(2);
        expect(db.solicitudes).toHaveLength(0);
    });

    it("envía la solicitud a la API (POST /solicitudes) y muestra la confirmación", async () => {
        renderContacto();
        completar();
        fireEvent.click(screen.getByLabelText("¿Necesitas financiamiento?"));
        fireEvent.click(screen.getByRole("button", { name: "Contacta al vendedor" }));
        expect(await screen.findByText(/Un vendedor te contactará pronto con opciones de financiamiento/)).toBeInTheDocument();
        expect(db.solicitudes[0]).toMatchObject({ tipo: "solicitud", productoId: 1, vehiculo: "2026 BMW Serie 3", financiamiento: true, estado: "Pendiente" });
    });

    it("con sesión iniciada completa los datos del cliente y la solicitud queda asociada a su cuenta", async () => {
        agregarUsuario({ id: 7, nombre: "Ana María", correo: "ana@gmail.com", telefono: "+56 9 1234 5678", tipoUsuario: "Cliente" });
        renderContacto({ sesion: "ana@gmail.com" });
        expect(await screen.findByDisplayValue("ana@gmail.com")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Contacta al vendedor" }));
        await screen.findByText(/Un vendedor te contactará pronto/);
        expect(db.solicitudes[0].usuarioId).toBe(7);
    });

    it("muestra el error del servidor si la API falla", async () => {
        globalThis.fetch.mockResolvedValueOnce({ ok: false, status: 409, text: async () => JSON.stringify({ mensaje: "El vehículo no tiene stock disponible." }) });
        renderContacto();
        completar();
        fireEvent.click(screen.getByRole("button", { name: "Contacta al vendedor" }));
        expect(await screen.findByText("El vehículo no tiene stock disponible.")).toBeInTheDocument();
    });

    it("'Recordar mi información' deja los datos listos para la próxima vez", async () => {
        const { unmount } = renderContacto();
        completar();
        fireEvent.click(screen.getByLabelText("Recordar mi información"));
        fireEvent.click(screen.getByRole("button", { name: "Contacta al vendedor" }));
        await screen.findByText(/Un vendedor te contactará pronto/);
        expect(obtenerContactoRecordado()).toEqual({ nombre: "Ana María", correo: "ana@gmail.com", telefono: "+56 9 1234 5678" });
        unmount();
        renderContacto();
        expect(screen.getByLabelText("Nombre completo")).toHaveValue("Ana María");
        expect(screen.getByLabelText("Recordar mi información")).toBeChecked();
    });

    it("ofrece otras formas de contacto: WhatsApp y llamada", () => {
        const onCerrar = vi.fn();
        renderContacto(undefined, onCerrar);
        expect(screen.getByRole("link", { name: /Chatear por WhatsApp/ })).toHaveAttribute("href", expect.stringMatching(/^https:\/\/wa\.me\/\d+\?text=/));
        expect(screen.getByRole("link", { name: /Llamar/ })).toHaveAttribute("href", expect.stringMatching(/^tel:\+/));
        fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
        expect(onCerrar).toHaveBeenCalledTimes(1);
    });
});
