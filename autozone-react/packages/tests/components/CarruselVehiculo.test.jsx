import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DetalleVehiculo from "../../../src/components/DetalleVehiculo";
import catalogo from "../support/catalogo";

// Las galerías de interiores ahora vienen del backend (tabla producto_imagenes_interior).
describe("Galerías de vehículos", () => {
    it("recorre los interiores en ambos sentidos", async () => {
        const producto = catalogo.find((auto) => auto.nombre === "BMW Serie 3");
        render(<DetalleVehiculo producto={producto} onCerrar={() => {}} onContactar={() => {}} />);

        const exterior = screen.getByAltText("BMW Serie 3").closest(".carousel-item");
        const blanco = screen.getByAltText("BMW Serie 3: interior beige Canberra").closest(".carousel-item");
        const negro = screen.getByAltText("BMW Serie 3: interior negro").closest(".carousel-item");
        const rojo = screen.getByAltText("BMW Serie 3: interior rojo Tacora").closest(".carousel-item");
        expect(exterior).toHaveClass("active");
        for (const diapositiva of [blanco, negro, rojo, exterior]) {
            fireEvent.click(screen.getByRole("button", { name: "Foto siguiente" }));
            await waitFor(() => expect(diapositiva).toHaveClass("active"));
        }
        fireEvent.click(screen.getByRole("button", { name: "Foto anterior" }));
        await waitFor(() => expect(rojo).toHaveClass("active"));
    });

    it("mantiene una imagen simple para vehículos sin galería", () => {
        const producto = { ...catalogo.find((auto) => auto.nombre === "Audi A4"), imagenesInterior: [] };
        render(<DetalleVehiculo producto={producto} onCerrar={() => {}} onContactar={() => {}} />);
        expect(screen.getByAltText("Audi A4")).toHaveAttribute("src", "/img/auto2.jpg");
        expect(screen.queryByRole("button", { name: "Foto siguiente" })).not.toBeInTheDocument();
    });

    it.each(["Audi A4", "Mercedes-Benz Clase C", "Toyota Corolla"])("muestra la galería de %s y permite recorrer sus colores", async (nombre) => {
        const producto = catalogo.find((auto) => auto.nombre === nombre);
        render(<DetalleVehiculo producto={producto} onCerrar={() => {}} onContactar={() => {}} />);
        expect(screen.getByText(producto.notaGaleria)).toBeInTheDocument();
        expect(producto.imagenesInterior).toHaveLength(3);
        for (const foto of producto.imagenesInterior) {
            fireEvent.click(screen.getByRole("button", { name: "Foto siguiente" }));
            await waitFor(() => expect(screen.getByAltText(foto.alt).closest(".carousel-item")).toHaveClass("active"));
            expect(screen.getByText(foto.etiqueta)).toBeInTheDocument();
        }
    });
});
