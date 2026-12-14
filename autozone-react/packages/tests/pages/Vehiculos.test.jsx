import { fireEvent, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Vehiculos from "../../../src/pages/Vehiculos";
import { obtenerFavoritos } from "../../../src/services/almacenamiento";
import { db } from "../support/apiFalsa";
import { renderizar } from "../support/renderizar";

// Espera a que lleguen los vehículos desde la API.
async function renderVehiculos(ruta = "/vehiculos") {
    const resultado = renderizar(<Vehiculos />, { ruta });
    await screen.findAllByRole("button", { name: "Ver detalles" });
    return resultado;
}

describe("Página Vehículos (autos nuevos)", () => {
    it("muestra 'Cargando' y luego una tarjeta por auto, sin carrito ni compra en línea", async () => {
        renderizar(<Vehiculos />, { ruta: "/vehiculos" });
        expect(screen.getByRole("status")).toHaveTextContent("Cargando vehículos...");
        expect(await screen.findAllByRole("button", { name: "Ver detalles" })).toHaveLength(4);
        expect(screen.getAllByRole("button", { name: "✉ Contactar vendedor" })).toHaveLength(4);
        expect(screen.queryByText(/carrito/i)).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Comprar/ })).not.toBeInTheDocument();
    });

    it("filtra por categoría (estado 'categoria')", async () => {
        await renderVehiculos();
        fireEvent.click(screen.getByRole("button", { name: "Híbrido" }));
        expect(screen.getAllByRole("button", { name: "Ver detalles" })).toHaveLength(1);
        expect(screen.getByRole("heading", { name: "2026 Toyota Corolla" })).toBeInTheDocument();
    });

    it("abre la ficha o el contacto según la URL", async () => {
        const { unmount } = await renderVehiculos("/vehiculos?auto=2");
        expect(screen.getByRole("dialog", { name: "Detalle Audi A4" })).toBeInTheDocument();
        unmount();
        await renderVehiculos("/vehiculos?auto=2&contacto=1");
        expect(screen.getByRole("dialog", { name: "Contacta al vendedor(a)" })).toHaveTextContent("2026 Audi A4");
    });

    it("desde la tarjeta: Contactar vendedor → enviar solicitud a la API", async () => {
        await renderVehiculos();
        fireEvent.click(screen.getAllByRole("button", { name: "✉ Contactar vendedor" })[0]);
        const ventana = screen.getByRole("dialog", { name: "Contacta al vendedor(a)" });
        fireEvent.change(within(ventana).getByLabelText("Nombre completo"), { target: { value: "Juan Pérez" } });
        fireEvent.change(within(ventana).getByLabelText("Correo electrónico"), { target: { value: "juan@gmail.com" } });
        fireEvent.change(within(ventana).getByLabelText("Teléfono de contacto"), { target: { value: "912345678" } });
        fireEvent.click(within(ventana).getByRole("button", { name: "Contacta al vendedor" }));
        expect(await screen.findByText(/Un vendedor te contactará pronto/)).toBeInTheDocument();
        expect(db.solicitudes[0]).toMatchObject({ productoId: 1, nombre: "Juan Pérez" });
    });

    it("desde la ficha también se puede contactar al vendedor y cerrar", async () => {
        await renderVehiculos();
        fireEvent.click(screen.getAllByRole("button", { name: "Ver detalles" })[1]);
        fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "✉ Contactar vendedor" }));
        expect(screen.getByRole("dialog", { name: "Contacta al vendedor(a)" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("marca favoritos y los guarda en localStorage", async () => {
        await renderVehiculos();
        fireEvent.click(screen.getByRole("button", { name: "Agregar a favoritos Audi A4" }));
        expect(obtenerFavoritos()).toEqual([2]);
        fireEvent.click(screen.getByRole("button", { name: "Quitar de favoritos Audi A4" }));
        expect(obtenerFavoritos()).toEqual([]);
    });
});
