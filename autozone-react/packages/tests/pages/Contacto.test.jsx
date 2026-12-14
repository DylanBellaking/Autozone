import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Contacto from "../../../src/pages/Contacto";
import { db } from "../support/apiFalsa";

describe("Página Contacto", () => {
    it("muestra los datos de la empresa", () => {
        render(<Contacto />);
        expect(screen.getByText("contacto@autozone.cl")).toBeInTheDocument();
    });

    it("no envía el mensaje si el asunto o el mensaje son muy cortos", () => {
        render(<Contacto />);
        fireEvent.change(screen.getByLabelText("Asunto"), { target: { value: "Ho" } });
        fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
        expect(screen.getByText("El asunto debe tener al menos 3 caracteres.")).toBeInTheDocument();
        expect(screen.getByText("El mensaje debe tener al menos 10 caracteres.")).toBeInTheDocument();
        expect(fetch).not.toHaveBeenCalled();
    });

    it("con datos válidos lo envía a la API, limpia el formulario y avisa", async () => {
        render(<Contacto />);
        fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ana" } });
        fireEvent.change(screen.getByLabelText("Correo"), { target: { value: "ana@gmail.com" } });
        fireEvent.change(screen.getByLabelText("Asunto"), { target: { value: "Consulta" } });
        fireEvent.change(screen.getByLabelText("Mensaje"), { target: { value: "Quiero agendar una visita." } });
        fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
        expect(await screen.findByRole("status")).toHaveTextContent("¡Mensaje enviado correctamente!");
        expect(screen.getByLabelText("Nombre")).toHaveValue("");
        expect(db.solicitudes[0]).toMatchObject({ tipo: "contacto", asunto: "Consulta" });
    });
});
